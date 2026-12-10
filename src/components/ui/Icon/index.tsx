import type { LucideIcon } from 'lucide-react';
import type { ComponentType, SVGProps } from 'react';

import { cn } from '@/utils/cn';

export type TIcon = LucideIcon | ComponentType<SVGProps<SVGSVGElement>>;

export type IconProps = {
  icon: TIcon;
  size?: number;
  color?: string;
  strokeWidth?: number;
  rotate?: number;
  fill?: string;
  label?: string;
  className?: string;
};

const Icon = ({
  icon: IconComponent,
  size = 24,
  color = 'currentColor',
  strokeWidth = 2,
  rotate = 0,
  fill = 'none',
  label,
  className,
}: IconProps) => {
  return (
    <IconComponent
      aria-hidden={label ? undefined : true}
      aria-label={label}
      className={cn('shrink-0 overflow-visible', className)}
      fill={fill}
      height={size}
      role={label ? 'img' : undefined}
      strokeWidth={strokeWidth}
      style={{ color, rotate: rotate ? `${rotate}deg` : undefined }}
      width={size}
    />
  );
};

export default Icon;
