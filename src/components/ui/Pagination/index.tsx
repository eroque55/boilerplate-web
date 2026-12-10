'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';

import { TPaginationMeta } from '@/types/api';
import { cn } from '@/utils/cn';

import Icon from '../Icon';

type Props = Pick<TPaginationMeta, 'page' | 'pageCount'> & {
  total?: number;
  disabled?: boolean;
  className?: string;
  onPageChange: (page: number) => void;
};

const PAGE_BUTTON_CLASSES =
  'flex size-9 items-center justify-center rounded-lg border border-neutral-200 text-neutral-600 transition hover:bg-neutral-100 disabled:cursor-default disabled:opacity-40 disabled:hover:bg-transparent dark:border-neutral-700 dark:text-neutral-300 dark:hover:bg-neutral-800';

const formatTotal = (total: number) =>
  `${total.toLocaleString('pt-BR')} ${total === 1 ? 'item' : 'itens'}`;

const Pagination = ({
  page,
  pageCount,
  total,
  disabled = false,
  className,
  onPageChange,
}: Props) => {
  if (pageCount <= 1) {
    return null;
  }

  return (
    <nav
      aria-label="Paginação"
      className={cn('flex items-center justify-between gap-4', className)}
    >
      <span className="text-sm text-neutral-500 dark:text-neutral-400">
        {total === undefined ? null : formatTotal(total)}
      </span>

      <div className="flex items-center gap-3">
        <button
          aria-label="Página anterior"
          className={PAGE_BUTTON_CLASSES}
          disabled={disabled || page <= 1}
          type="button"
          onClick={() => onPageChange(page - 1)}
        >
          <Icon icon={ChevronLeft} size={14} />
        </button>

        <span className="text-sm text-neutral-600 tabular-nums dark:text-neutral-300">
          {`Página ${page} de ${pageCount}`}
        </span>

        <button
          aria-label="Próxima página"
          className={PAGE_BUTTON_CLASSES}
          disabled={disabled || page >= pageCount}
          type="button"
          onClick={() => onPageChange(page + 1)}
        >
          <Icon icon={ChevronRight} size={14} />
        </button>
      </div>
    </nav>
  );
};

export default Pagination;
