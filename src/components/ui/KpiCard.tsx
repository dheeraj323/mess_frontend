import React from 'react';
import { cn } from '@/lib/utils';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { Typography } from './Typography';

export interface KpiCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  change?: {
    value: string;
    type: 'increase' | 'decrease' | 'neutral';
  };
  icon?: React.ReactNode;
  variant?: 'default' | 'primary' | 'secondary' | 'warning';
  className?: string;
}

export const KpiCard: React.FC<KpiCardProps> = ({
  title,
  value,
  subtitle,
  change,
  icon,
  className,
}) => {
  return (
    <div
      className={cn(
        'p-5 bg-white border border-slate-200 rounded-xl shadow-xs flex flex-col justify-between gap-3',
        className
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <Typography variant="label" color="muted">
          {title}
        </Typography>
        {icon && <span className="text-slate-400">{icon}</span>}
      </div>

      <div className="space-y-1">
        <Typography variant="h2" color="primary" className="tabular-nums">
          {value}
        </Typography>
        {(subtitle || change) && (
          <div className="flex items-center gap-2 flex-wrap text-xs">
            {change && (
              <span
                className={cn(
                  'inline-flex items-center gap-1 font-semibold',
                  change.type === 'increase' && 'text-emerald-700',
                  change.type === 'decrease' && 'text-red-600',
                  change.type === 'neutral' && 'text-slate-500'
                )}
              >
                {change.type === 'increase' && <TrendingUp className="w-3 h-3" />}
                {change.type === 'decrease' && <TrendingDown className="w-3 h-3" />}
                {change.type === 'neutral' && <Minus className="w-3 h-3" />}
                {change.value}
              </span>
            )}
            {subtitle && (
              <Typography variant="caption" color="muted">
                {subtitle}
              </Typography>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
