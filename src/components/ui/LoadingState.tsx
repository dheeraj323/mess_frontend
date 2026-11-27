import React from 'react';
import { cn } from '@/lib/utils';
import { Loader2 } from 'lucide-react';
import { Typography } from './Typography';

export interface LoadingStateProps {
  message?: string;
  variant?: 'spinner' | 'skeleton' | 'fullScreen';
  className?: string;
}

export const LoadingState: React.FC<LoadingStateProps> = ({
  message = 'Loading data...',
  variant = 'spinner',
  className,
}) => {
  if (variant === 'fullScreen') {
    return (
      <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-slate-900/40 backdrop-blur-sm">
        <div className="w-12 h-12 flex items-center justify-center bg-emerald-600 text-white rounded-2xl shadow-floating mb-4 animate-bounce">
          <Loader2 className="w-6 h-6 animate-spin" />
        </div>
        <Typography variant="body" color="inverse" className="font-bold tracking-wide">
          {message}
        </Typography>
      </div>
    );
  }

  if (variant === 'skeleton') {
    return (
      <div className={cn('w-full space-y-4 p-6 bg-white rounded-xl border border-slate-200 shadow-xs', className)}>
        <div className="h-6 bg-slate-100 rounded-md w-1/3 animate-pulse" />
        <div className="h-4 bg-slate-100 rounded-md w-2/3 animate-pulse" />
        <div className="space-y-2 pt-2">
          <div className="h-10 bg-slate-100 rounded-lg animate-pulse" />
          <div className="h-10 bg-slate-100 rounded-lg animate-pulse" />
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center p-8 sm:p-12 text-center bg-white border border-slate-200 rounded-xl shadow-xs my-4',
        className
      )}
    >
      <Loader2 className="w-8 h-8 text-emerald-600 animate-spin mb-3" />
      <Typography variant="body-small" color="muted" className="font-semibold">
        {message}
      </Typography>
    </div>
  );
};
