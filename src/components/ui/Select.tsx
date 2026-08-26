import React from 'react';
import { cn } from '@/lib/utils';
import { ChevronDown } from 'lucide-react';
import { Typography } from './Typography';

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  helperText?: string;
  options?: SelectOption[];
}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  (
    {
      className,
      label,
      error,
      helperText,
      options,
      children,
      disabled,
      id,
      ...props
    },
    ref
  ) => {
    const selectId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);

    return (
      <div className="w-full space-y-1.5">
        {label && (
          <Typography
            as="label"
            htmlFor={selectId}
            variant="label"
            color="secondary"
            className="block select-none"
          >
            {label}
          </Typography>
        )}
        <div className="relative flex items-center">
          <select
            id={selectId}
            ref={ref}
            disabled={disabled}
            className={cn(
              'w-full h-11 pl-3.5 pr-9 text-sm text-slate-900 bg-white border border-slate-200 rounded-xl appearance-none transition-all duration-200 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-500/20 disabled:opacity-50 disabled:bg-slate-50 shadow-xs cursor-pointer',
              error && 'border-red-500 focus:border-red-500 focus:ring-red-500/20',
              className
            )}
            {...props}
          >
            {options
              ? options.map((opt) => (
                  <option key={opt.value} value={opt.value} disabled={opt.disabled}>
                    {opt.label}
                  </option>
                ))
              : children}
          </select>
          <div className="absolute right-3.5 text-slate-400 pointer-events-none flex items-center justify-center">
            <ChevronDown className="w-4 h-4" />
          </div>
        </div>
        {error ? (
          <Typography variant="caption" color="error" className="font-medium block">
            {error}
          </Typography>
        ) : helperText ? (
          <Typography variant="caption" color="muted" className="block">
            {helperText}
          </Typography>
        ) : null}
      </div>
    );
  }
);

Select.displayName = 'Select';
