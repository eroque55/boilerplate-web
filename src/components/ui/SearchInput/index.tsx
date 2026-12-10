'use client';

import { Search, X } from 'lucide-react';
import { InputHTMLAttributes, useRef } from 'react';

import { cn } from '@/utils/cn';

import Icon from '../Icon';

type Props = {
  value: string;
  onChange: (value: string) => void;
  label?: string;
} & Omit<InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange' | 'type'>;

const SearchInput = ({
  value,
  onChange,
  label = 'Buscar',
  placeholder = 'Buscar',
  className,
  onKeyDown,
  ...props
}: Props) => {
  const inputRef = useRef<HTMLInputElement>(null);

  const clear = () => {
    onChange('');
    inputRef.current?.focus();
  };

  return (
    <div className={cn('relative flex w-full items-center', className)}>
      <span className="pointer-events-none absolute left-3.5 flex items-center text-neutral-400">
        <Icon icon={Search} size={18} />
      </span>

      <input
        ref={inputRef}
        aria-label={label}
        className="w-full rounded-xl border border-neutral-200 bg-white py-3 pr-10.5 pl-10.5 text-sm text-neutral-900
          transition outline-none placeholder:text-neutral-400 hover:border-neutral-300 focus:border-primary
          dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-100 dark:placeholder:text-neutral-500
          dark:hover:border-neutral-600 [&::-webkit-search-cancel-button]:hidden"
        placeholder={placeholder}
        type="search"
        value={value}
        onChange={event => onChange(event.target.value)}
        onKeyDown={event => {
          if (event.key === 'Escape' && value) {
            event.preventDefault();
            onChange('');
          }

          onKeyDown?.(event);
        }}
        {...props}
      />

      {value && (
        <button
          aria-label="Limpar busca"
          className="absolute right-3 flex items-center rounded-full p-1 text-neutral-400 transition
            hover:bg-neutral-100 hover:text-neutral-600 dark:hover:bg-neutral-700 dark:hover:text-neutral-200"
          type="button"
          onClick={clear}
        >
          <Icon icon={X} size={16} />
        </button>
      )}
    </div>
  );
};

export default SearchInput;
