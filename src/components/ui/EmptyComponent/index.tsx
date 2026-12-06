import { ReactNode } from 'react';

import { cn } from '@/utils/cn';

import Icon, { IconProps } from '../Icon';

type Props = {
  title?: string;
  description?: string;
  icon?: IconProps;
  action?: ReactNode;
  className?: string;
};

const EmptyComponent = ({
  title = 'Nada encontrado',
  description,
  icon,
  action,
  className,
}: Props) => {
  return (
    <div
      className={cn(
        'my-auto flex flex-col items-center justify-center gap-3 py-10 text-center',
        className,
      )}
    >
      {icon && (
        <span className="text-neutral-400 dark:text-neutral-500">
          <Icon size={32} {...icon} />
        </span>
      )}

      <div className="flex max-w-sm flex-col gap-1">
        <p className="text-sm font-medium text-neutral-700 dark:text-neutral-200">
          {title}
        </p>

        {description && (
          <p className="text-sm text-neutral-500 dark:text-neutral-400">
            {description}
          </p>
        )}
      </div>

      {action}
    </div>
  );
};

export default EmptyComponent;
