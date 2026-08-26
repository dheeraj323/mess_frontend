import React from 'react';
import { cn } from '@/lib/utils';

export interface DividerProps extends React.HTMLAttributes<HTMLDivElement> {
  orientation?: 'horizontal' | 'vertical';
  variant?: 'default' | 'subtle' | 'strong';
  label?: string;
}

export const Divider: React.FC<DividerProps> = ({
  orientation = 'horizontal',
  variant = 'default',
  label,
  className,
  ...props
}) => {
  const variantStyles = {
    default: 'border-slate-200',
    subtle: 'border-slate-100',
    strong: 'border-slate-300',
  };

  if (orientation === 'vertical') {
    return (
      <div
        className={cn('inline-block h-full min-h-[1em] border-r align-middle', variantStyles[variant], className)}
        {...props}
      />
    );
  }

  if (label) {
    return (
      <div className={cn('relative flex items-center my-4', className)} {...props}>
        <div className={cn('flex-grow border-t', variantStyles[variant])} />
        <span className="px-3 text-xs font-medium text-slate-500 bg-white uppercase tracking-wider shrink-0">
          {label}
        </span>
        <div className={cn('flex-grow border-t', variantStyles[variant])} />
      </div>
    );
  }

  return (
    <div
      className={cn('w-full border-t my-4', variantStyles[variant], className)}
      {...props}
    />
  );
};
