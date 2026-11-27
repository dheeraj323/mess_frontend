import React from 'react';
import { cn } from '@/lib/utils';
import { Search as SearchIcon, X } from 'lucide-react';

export interface SearchProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'onChange'> {
  value?: string;
  onChange?: (value: string) => void;
  onClear?: () => void;
  shortcutHint?: string;
}

export const Search: React.FC<SearchProps> = ({
  className,
  value = '',
  onChange,
  onClear,
  placeholder = 'Search students, bookings, staff...',
  shortcutHint,
  ...props
}) => {
  return (
    <div className={cn('relative flex items-center w-full', className)}>
      <div className="absolute left-3 text-slate-400 pointer-events-none flex items-center justify-center">
        <SearchIcon className="w-4 h-4" />
      </div>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange?.(e.target.value)}
        placeholder={placeholder}
        className="w-full h-11 pl-9 pr-9 text-sm text-slate-900 bg-white border border-slate-200 rounded-xl transition-all duration-200 placeholder:text-slate-400 focus:outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-500/20 shadow-xs"
        {...props}
      />
      {value ? (
        <button
          type="button"
          onClick={() => {
            onChange?.('');
            onClear?.();
          }}
          className="absolute right-2.5 p-1 text-slate-400 hover:text-slate-700 rounded-md transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      ) : shortcutHint ? (
        <div className="absolute right-2.5 pointer-events-none">
          <kbd className="px-1.5 py-0.5 text-[10px] font-medium text-slate-400 bg-slate-100 border border-slate-200 rounded">
            {shortcutHint}
          </kbd>
        </div>
      ) : null}
    </div>
  );
};
