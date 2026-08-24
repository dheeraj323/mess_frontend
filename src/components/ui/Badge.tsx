import React from 'react';
import { cn } from '@/lib/utils';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'primary' | 'secondary' | 'warning' | 'error' | 'neutral' | 'outline';
  size?: 'sm' | 'md';
  icon?: React.ReactNode;
}

export const Badge: React.FC<BadgeProps> = ({
  className,
  variant = 'primary',
  size = 'md',
  icon,
  children,
  ...props
}) => {
  const variantStyles = {
    primary: 'bg-blue-100 text-blue-700',
    secondary: 'bg-emerald-100 text-emerald-700',
    warning: 'bg-amber-100 text-amber-700',
    error: 'bg-red-100 text-red-700',
    neutral: 'bg-gray-100 text-gray-600',
    outline: 'bg-transparent text-gray-700 border border-gray-300',
  };

  const sizeStyles = {
    sm: 'px-2 py-0.5 text-[11px] rounded-md gap-1',
    md: 'px-2.5 py-1 text-xs rounded-md gap-1.5',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center font-medium leading-none',
        variantStyles[variant],
        sizeStyles[size],
        className
      )}
      {...props}
    >
      {icon && <span className="inline-block shrink-0">{icon}</span>}
      {children}
    </span>
  );
};
