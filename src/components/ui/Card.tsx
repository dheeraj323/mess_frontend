import React from 'react';
import { cn } from '@/lib/utils';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'flat' | 'qrPass';
}

export const Card = React.forwardRef<HTMLDivElement, CardProps>(
  ({ className, variant = 'default', children, ...props }, ref) => {
    const variantStyles = {
      default: 'bg-white border border-gray-200 rounded-xl',
      flat: 'bg-gray-50 border border-gray-100 rounded-xl',
      qrPass: 'bg-white border-2 border-dashed border-blue-500 rounded-2xl p-6',
    };

    return (
      <div
        ref={ref}
        className={cn('p-5 transition-all duration-150', variantStyles[variant], className)}
        {...props}
      >
        {children}
      </div>
    );
  }
);
Card.displayName = 'Card';

export const CardHeader = ({
  className,
  title,
  subtitle,
  action,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement> & {
  title?: React.ReactNode;
  subtitle?: React.ReactNode;
  action?: React.ReactNode;
}) => (
  <div
    className={cn('flex items-start justify-between gap-4 pb-4 border-b border-gray-100', className)}
    {...props}
  >
    <div>
      {title && <h3 className="text-base font-semibold text-gray-900">{title}</h3>}
      {subtitle && <p className="text-sm text-gray-500 mt-0.5">{subtitle}</p>}
      {children}
    </div>
    {action && <div>{action}</div>}
  </div>
);

export const CardContent = ({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) => (
  <div className={cn('pt-4', className)} {...props}>
    {children}
  </div>
);

export const CardFooter = ({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) => (
  <div
    className={cn('flex items-center justify-end gap-3 pt-4 border-t border-gray-100 mt-4', className)}
    {...props}
  >
    {children}
  </div>
);
