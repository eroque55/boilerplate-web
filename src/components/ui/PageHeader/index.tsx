import { ReactNode } from 'react';

import { cn } from '@/utils/cn';

type Props = {
  title: string;
  description?: string;
  actions?: ReactNode;
  className?: string;
};

const PageHeader = ({ title, description, actions, className }: Props) => {
  return (
    <header
      className={cn(
        'flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between',
        className,
      )}
    >
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold text-neutral-900 dark:text-neutral-100">
          {title}
        </h1>

        {description && (
          <p className="text-sm text-neutral-500 dark:text-neutral-400">
            {description}
          </p>
        )}
      </div>

      {actions && (
        <div className="flex shrink-0 items-center gap-2">{actions}</div>
      )}
    </header>
  );
};

export default PageHeader;
