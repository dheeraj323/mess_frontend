import React from 'react';
import { cn } from '@/lib/utils';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

export interface KpiCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  change?: {
    value: string;
    type: 'increase' | 'decrease' | 'neutral';
  };
  icon?: React.ReactNode;
  iconColor?: string;
  variant?: 'primary' | 'secondary' | 'warning' | 'default';
  className?: string;
}

export const KpiCard: React.FC<KpiCardProps> = ({
  title,
  value,
  subtitle,
  change,
  icon,
  iconColor,
  variant = 'default',
  className,
}) => {
  const variantColorMap = {
    default: 'bg-blue-50 text-blue-600',
    primary: 'bg-blue-50 text-blue-600',
    secondary: 'bg-emerald-50 text-emerald-600',
    warning: 'bg-amber-50 text-amber-600',
  };

  const resolvedIconColor = iconColor || variantColorMap[variant];

  return (
    <div
      className={cn(
        'p-5 bg-white border border-gray-200 rounded-xl flex items-start justify-between gap-4',
        className
      )}
    >
      <div className="space-y-1.5 min-w-0">
        <p className="text-sm text-gray-500 font-medium truncate">{title}</p>
        <div className="text-2xl font-bold text-gray-900 tabular-nums tracking-tight">
          {value}
        </div>
        {(subtitle || change) && (
          <div className="flex items-center gap-2 pt-0.5 flex-wrap">
            {change && (
              <span
                className={cn(
                  'inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-md',
                  change.type === 'increase' && 'bg-emerald-50 text-emerald-700',
                  change.type === 'decrease' && 'bg-red-50 text-red-600',
                  change.type === 'neutral' && 'bg-gray-100 text-gray-500'
                )}
              >
                {change.type === 'increase' && <TrendingUp className="w-3 h-3" />}
                {change.type === 'decrease' && <TrendingDown className="w-3 h-3" />}
                {change.type === 'neutral' && <Minus className="w-3 h-3" />}
                {change.value}
              </span>
            )}
            {subtitle && <span className="text-xs text-gray-400">{subtitle}</span>}
          </div>
        )}
      </div>

      {icon && (
        <div
          className={cn(
            'w-10 h-10 flex items-center justify-center rounded-lg shrink-0',
            resolvedIconColor
          )}
        >
          {icon}
        </div>
      )}
    </div>
  );
};
