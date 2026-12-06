import { describe, expect, it, vi } from 'vitest';

import { renderWithProviders, screen, userEvent } from '@/test/utils';

import Pagination from './index';

describe('Pagination', () => {
  it('renders nothing when everything fits on one page', () => {
    renderWithProviders(
      <Pagination page={1} pageCount={1} onPageChange={vi.fn()} />,
    );

    expect(
      screen.queryByRole('navigation', { name: 'Paginação' }),
    ).not.toBeInTheDocument();
  });

  it('disables "previous" on the first page and moves forward', async () => {
    const onPageChange = vi.fn();
    renderWithProviders(
      <Pagination
        page={1}
        pageCount={3}
        total={25}
        onPageChange={onPageChange}
      />,
    );

    expect(screen.getByText('Página 1 de 3')).toBeInTheDocument();
    expect(screen.getByText('25 itens')).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Página anterior' }),
    ).toBeDisabled();

    await userEvent.click(
      screen.getByRole('button', { name: 'Próxima página' }),
    );

    expect(onPageChange).toHaveBeenCalledWith(2);
  });

  it('disables "next" on the last page and moves back', async () => {
    const onPageChange = vi.fn();
    renderWithProviders(
      <Pagination page={3} pageCount={3} onPageChange={onPageChange} />,
    );

    expect(
      screen.getByRole('button', { name: 'Próxima página' }),
    ).toBeDisabled();

    await userEvent.click(
      screen.getByRole('button', { name: 'Página anterior' }),
    );

    expect(onPageChange).toHaveBeenCalledWith(2);
  });
});
