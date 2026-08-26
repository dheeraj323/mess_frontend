import React from 'react';
import NextLink from 'next/link';
import { cn } from '@/lib/utils';

export interface LinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  href: string;
  variant?: 'primary' | 'secondary' | 'muted' | 'underline';
  size?: 'sm' | 'md' | 'lg';
  external?: boolean;
}

export const Link: React.FC<LinkProps> = ({
  href,
  variant = 'primary',
  size = 'md',
  external = false,
  className,
  children,
  ...props
}) => {
  const variantStyles = {
    primary: 'text-blue-600 hover:text-blue-700 font-semibold',
    secondary: 'text-slate-700 hover:text-slate-900 font-medium',
    muted: 'text-slate-500 hover:text-slate-800 font-medium',
    underline: 'text-blue-600 hover:text-blue-700 underline underline-offset-4 font-semibold',
  };

  const sizeStyles = {
    sm: 'text-xs',
    md: 'text-sm',
    lg: 'text-base',
  };

  const combinedClasses = cn(
    'inline-flex items-center gap-1 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded',
    variantStyles[variant],
    sizeStyles[size],
    className
  );

  if (external) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={combinedClasses}
        {...props}
      >
        {children}
      </a>
    );
  }

  return (
    <NextLink href={href} className={combinedClasses} {...props}>
      {children}
    </NextLink>
  );
};
