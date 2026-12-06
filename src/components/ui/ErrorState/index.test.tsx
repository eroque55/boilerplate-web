import { AxiosError, AxiosHeaders } from 'axios';
import { describe, expect, it, vi } from 'vitest';

import { renderWithProviders, screen, userEvent } from '@/test/utils';

import ErrorState from './index';

const apiError = (detail: string) =>
  new AxiosError(
    'Request failed with status code 403',
    '403',
    undefined,
    null,
    {
      status: 403,
      statusText: 'Forbidden',
      headers: {},
      config: { headers: new AxiosHeaders() },
      data: { status: 403, detail },
    },
  );

describe('ErrorState', () => {
  it("shows the API's detail instead of the axios message", () => {
    renderWithProviders(<ErrorState error={apiError('Acesso negado')} />);

    expect(screen.getByText('Acesso negado')).toBeInTheDocument();
    expect(screen.queryByText(/status code/)).not.toBeInTheDocument();
  });

  it('retries when the button is pressed', async () => {
    const onRetry = vi.fn();
    renderWithProviders(<ErrorState onRetry={onRetry} />);

    await userEvent.click(
      screen.getByRole('button', { name: 'Tentar novamente' }),
    );

    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it('hides the retry button without onRetry', () => {
    renderWithProviders(<ErrorState />);

    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });
});
