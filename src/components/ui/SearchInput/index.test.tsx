import { useState } from 'react';
import { describe, expect, it } from 'vitest';

import { renderWithProviders, screen, userEvent } from '@/test/utils';

import SearchInput from './index';

const Host = ({ initial = '' }: { initial?: string }) => {
  const [value, setValue] = useState(initial);

  return <SearchInput value={value} onChange={setValue} />;
};

describe('SearchInput', () => {
  it('shows the clear button only while there is text', async () => {
    renderWithProviders(<Host />);

    expect(
      screen.queryByRole('button', { name: 'Limpar busca' }),
    ).not.toBeInTheDocument();

    await userEvent.type(screen.getByRole('searchbox'), 'ana');

    expect(
      screen.getByRole('button', { name: 'Limpar busca' }),
    ).toBeInTheDocument();
  });

  it('clears the value and keeps focus on the input', async () => {
    renderWithProviders(<Host initial="ana" />);

    await userEvent.click(screen.getByRole('button', { name: 'Limpar busca' }));

    const input = screen.getByRole('searchbox');
    expect(input).toHaveValue('');
    expect(input).toHaveFocus();
  });

  it('clears the value on Escape', async () => {
    renderWithProviders(<Host initial="ana" />);

    await userEvent.type(screen.getByRole('searchbox'), '{Escape}');

    expect(screen.getByRole('searchbox')).toHaveValue('');
  });
});
