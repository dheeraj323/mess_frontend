import React from 'react';
import { cn } from '@/lib/utils';
import { Inbox } from 'lucide-react';

export interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon = <Inbox className="w-12 h-12 text-[#777587]" />,
  title,
  description,
  action,
  className,
}) => {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center p-8 sm:p-12 text-center bg-white border border-[#e2e8f0] rounded-xl shadow-soft my-4',
        className
      )}
    >
      <div className="w-16 h-16 flex items-center justify-center bg-[#eff4ff] text-[#4f46e5] rounded-full mb-4">
        {icon}
      </div>
      <h3 className="text-lg font-bold text-[#0b1c30] tracking-tight">{title}</h3>
      {description && (
        <p className="text-xs sm:text-sm text-[#464555] max-w-md mt-1 mb-6 leading-relaxed">
          {description}
        </p>
      )}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
};
