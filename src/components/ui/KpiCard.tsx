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
        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{title}</p>
        {icon && <span className="text-slate-400">{icon}</span>}
      </div>

      <div className="space-y-1">
        <div className="text-2xl font-bold text-slate-900 tabular-nums tracking-tight">
          {value}
        </div>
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
            {subtitle && <span className="text-slate-500">{subtitle}</span>}
          </div>
        )}
      </div>
    </div>
  );
};


