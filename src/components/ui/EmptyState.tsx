import React from 'react';
import { cn } from '@/lib/utils';
import { Inbox } from 'lucide-react';
import { Typography } from './Typography';

export interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon = <Inbox className="w-12 h-12 text-slate-400" />,
  title,
  description,
  action,
  className,
}) => {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center p-8 sm:p-12 text-center bg-white border border-slate-200 rounded-xl shadow-xs my-4',
        className
      )}
    >
      <div className="w-16 h-16 flex items-center justify-center bg-blue-50 text-blue-600 rounded-full mb-4">
        {icon}
      </div>
      <Typography variant="h3" color="primary">
        {title}
      </Typography>
      {description && (
        <Typography variant="body-small" color="muted" className="max-w-md mt-1 mb-6 leading-relaxed">
          {description}
        </Typography>
      )}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
};
