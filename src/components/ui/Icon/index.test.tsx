import { Eye } from 'lucide-react';
import { describe, expect, it } from 'vitest';

import CustomIcon from '@/test/fixtures/CustomIcon.svg';
import { renderWithProviders, screen } from '@/test/utils';

import Icon from './index';

describe('Icon', () => {
  it('renders a Lucide icon with the given size and stroke', () => {
    renderWithProviders(<Icon icon={Eye} label="Visualizar" size={18} />);

    const svg = screen.getByRole('img', { name: 'Visualizar' });
    expect(svg).toHaveAttribute('width', '18');
    expect(svg).toHaveAttribute('stroke-width', '2');
  });

  it('renders a custom SVG through the same props', () => {
    renderWithProviders(
      <Icon icon={CustomIcon} label="Logo" size={20} strokeWidth={1.5} />,
    );

    const svg = screen.getByRole('img', { name: 'Logo' });
    expect(svg).toHaveAttribute('width', '20');
    expect(svg).toHaveAttribute('stroke-width', '1.5');
  });

  it('hides an unlabelled icon from screen readers', () => {
    renderWithProviders(<Icon icon={CustomIcon} />);

    expect(screen.queryByRole('img')).not.toBeInTheDocument();
  });
});
