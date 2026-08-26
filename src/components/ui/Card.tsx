import React from 'react';
import { cn } from '@/lib/utils';
import { Typography } from './Typography';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'flat' | 'muted';
}

export const Card = React.forwardRef<HTMLDivElement, CardProps>(
  ({ className, variant = 'default', children, ...props }, ref) => {
    const variantStyles = {
      default: 'bg-white border border-slate-200 rounded-xl shadow-xs',
      flat: 'bg-white border border-slate-200 rounded-xl',
      muted: 'bg-slate-50 border border-slate-200 rounded-xl',
    };

    return (
      <div
        ref={ref}
        className={cn('p-5 transition-colors', variantStyles[variant], className)}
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
    className={cn('flex items-start justify-between gap-4 pb-4 border-b border-slate-100', className)}
    {...props}
  >
    <div>
      {title && (
        typeof title === 'string' ? (
          <Typography variant="h4" color="primary" className="tracking-tight">
            {title}
          </Typography>
        ) : (
          title
        )
      )}
      {subtitle && (
        typeof subtitle === 'string' ? (
          <Typography variant="caption" color="muted" className="mt-0.5 block">
            {subtitle}
          </Typography>
        ) : (
          subtitle
        )
      )}
      {children}
    </div>
    {action && <div className="shrink-0">{action}</div>}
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
    className={cn('flex items-center justify-end gap-3 pt-4 border-t border-slate-100 mt-4', className)}
    {...props}
  >
    {children}
  </div>
);
