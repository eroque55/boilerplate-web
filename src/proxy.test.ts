// @vitest-environment node
import { NextFetchEvent, NextRequest } from 'next/server';
import { describe, expect, it } from 'vitest';

import { STORAGE_KEYS } from '@/constants/storageKeys';

import { proxy } from './proxy';

const visit = async (path: string, cookies: Record<string, string> = {}) => {
  const request = new NextRequest(new URL(path, 'http://localhost'));

  Object.entries(cookies).forEach(([name, value]) =>
    request.cookies.set(name, value),
  );

  const response = await proxy(request, {} as NextFetchEvent);

  return response?.headers.get('location') ?? null;
};

describe('proxy', () => {
  it('sends a visitor without a session to login, remembering the page', async () => {
    expect(await visit('/home?tab=2')).toBe(
      'http://localhost/login?redirect=%2Fhome%3Ftab%3D2',
    );
  });

  it('sends a visitor without a session at the root to login without a redirect', async () => {
    expect(await visit('/')).toBe('http://localhost/login');
  });

  it('lets a visitor without a session open the login page', async () => {
    expect(await visit('/login')).toBeNull();
  });

  it('sends a signed-in user away from login to home', async () => {
    expect(await visit('/login', { [STORAGE_KEYS.accessToken]: 'token' })).toBe(
      'http://localhost/home',
    );
  });

  it('keeps a user whose access token expired on the page, so the refresh can run', async () => {
    expect(
      await visit('/home', { [STORAGE_KEYS.refreshToken]: 'token' }),
    ).toBeNull();
  });
});
