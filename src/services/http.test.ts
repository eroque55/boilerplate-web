import { AxiosError, AxiosResponse, InternalAxiosRequestConfig } from 'axios';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { session } from '@/utils/session';

import { api } from './http';

const tokens = vi.hoisted(() => ({
  accessToken: null as string | null,
  refreshToken: null as string | null,
}));

vi.mock('@/utils/session', () => ({
  session: {
    getAccessToken: () => tokens.accessToken,
    getRefreshToken: () => tokens.refreshToken,
    rotate: vi.fn((pair: typeof tokens) => Object.assign(tokens, pair)),
    end: vi.fn(),
  },
}));

type THandler = (
  config: InternalAxiosRequestConfig,
) => readonly [number, unknown?];

const originalAdapter = api.defaults.adapter;

const respondWith = (handler: THandler) => {
  const adapter = vi.fn((config: InternalAxiosRequestConfig) => {
    const [status, data] = handler(config);
    const response: AxiosResponse = {
      config,
      data,
      headers: {},
      status,
      statusText: String(status),
    };

    return status >= 400
      ? Promise.reject(
          new AxiosError(
            `Request failed with status code ${status}`,
            AxiosError.ERR_BAD_REQUEST,
            config,
            null,
            response,
          ),
        )
      : Promise.resolve(response);
  });

  api.defaults.adapter = adapter;

  return adapter;
};

const authorizationOf = (config: InternalAxiosRequestConfig) =>
  config.headers.Authorization as string | undefined;

const callsTo = (adapter: ReturnType<typeof respondWith>, url: string) =>
  adapter.mock.calls.filter(([config]) => config.url === url);

describe('http', () => {
  beforeEach(() => {
    tokens.accessToken = 'access-1';
    tokens.refreshToken = 'refresh-1';
  });

  afterEach(() => {
    api.defaults.adapter = originalAdapter;
    vi.clearAllMocks();
  });

  it('sends the access token on private routes', async () => {
    const adapter = respondWith(() => [200]);

    await api.get('users/me');

    expect(authorizationOf(adapter.mock.calls[0][0])).toBe('Bearer access-1');
  });

  it('never sends the access token to the public auth routes', async () => {
    const adapter = respondWith(() => [200]);

    await api.post('auth/login');

    expect(authorizationOf(adapter.mock.calls[0][0])).toBeUndefined();
  });

  it('refreshes an expired token and retries the request with the new one', async () => {
    const adapter = respondWith(config => {
      if (config.url === 'auth/refresh') {
        return [200, { accessToken: 'access-2', refreshToken: 'refresh-2' }];
      }

      return authorizationOf(config) === 'Bearer access-2'
        ? [200, { id: 'user' }]
        : [401];
    });

    const { data } = await api.get('users/me');

    expect(data).toEqual({ id: 'user' });
    expect(JSON.parse(callsTo(adapter, 'auth/refresh')[0][0].data)).toEqual({
      refreshToken: 'refresh-1',
    });
    expect(session.rotate).toHaveBeenCalledWith({
      accessToken: 'access-2',
      refreshToken: 'refresh-2',
    });
  });

  it('shares one refresh between concurrent 401s', async () => {
    const adapter = respondWith(config => {
      if (config.url === 'auth/refresh') {
        return [200, { accessToken: 'access-2', refreshToken: 'refresh-2' }];
      }

      return authorizationOf(config) === 'Bearer access-2' ? [200] : [401];
    });

    await Promise.all([api.get('users/me'), api.get('orders'), api.get('a')]);

    expect(callsTo(adapter, 'auth/refresh')).toHaveLength(1);
  });

  it('ends the session when the refresh token is rejected', async () => {
    respondWith(() => [401]);

    const request = api.get('users/me');

    await expect(request).rejects.toMatchObject({
      config: { url: 'users/me' },
      response: { status: 401 },
    });
    expect(session.end).toHaveBeenCalledTimes(1);
  });

  it('ends the session without calling the API when there is no refresh token', async () => {
    tokens.refreshToken = null;
    const adapter = respondWith(() => [401]);

    await expect(api.get('users/me')).rejects.toBeInstanceOf(AxiosError);

    expect(callsTo(adapter, 'auth/refresh')).toHaveLength(0);
    expect(session.end).toHaveBeenCalledTimes(1);
  });

  it('treats a 401 from login as wrong credentials, not an expired session', async () => {
    const adapter = respondWith(() => [401]);

    await expect(api.post('auth/login')).rejects.toBeInstanceOf(AxiosError);

    expect(adapter).toHaveBeenCalledTimes(1);
    expect(session.end).not.toHaveBeenCalled();
  });

  it('retries only once when the new token is also rejected', async () => {
    let attempts = 0;
    const adapter = respondWith(config => {
      if (config.url === 'auth/refresh') {
        return [200, { accessToken: 'access-2', refreshToken: 'refresh-2' }];
      }

      attempts += 1;

      return attempts > 3 ? [200] : [401];
    });

    await expect(api.get('users/me')).rejects.toBeInstanceOf(AxiosError);

    expect(callsTo(adapter, 'users/me')).toHaveLength(2);
    expect(callsTo(adapter, 'auth/refresh')).toHaveLength(1);
  });

  it('replaces a network failure with a pt-BR message', async () => {
    api.defaults.adapter = config =>
      Promise.reject(
        new AxiosError('Network Error', AxiosError.ERR_NETWORK, config),
      );

    await expect(api.get('users/me')).rejects.toThrow(
      'Sem conexão com a internet!',
    );
  });
});
