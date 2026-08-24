import React from 'react';
import { cn } from '@/lib/utils';
import { Loader2 } from 'lucide-react';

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
      <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#f8f9ff]/80 backdrop-blur-sm">
        <div className="w-12 h-12 flex items-center justify-center bg-[#4f46e5] text-white rounded-2xl shadow-floating mb-4 animate-bounce">
          <Loader2 className="w-6 h-6 animate-spin" />
        </div>
        <p className="text-sm font-bold text-[#0b1c30] tracking-wide">{message}</p>
      </div>
    );
  }

  if (variant === 'skeleton') {
    return (
      <div className={cn('w-full space-y-4 p-6 bg-white rounded-xl border border-[#e2e8f0]', className)}>
        <div className="h-6 bg-[#eff4ff] rounded-md w-1/3 animate-pulse" />
        <div className="h-4 bg-[#eff4ff] rounded-md w-2/3 animate-pulse" />
        <div className="space-y-2 pt-2">
          <div className="h-10 bg-[#eff4ff] rounded-lg animate-pulse" />
          <div className="h-10 bg-[#eff4ff] rounded-lg animate-pulse" />
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center p-8 sm:p-12 text-center bg-white border border-[#e2e8f0] rounded-xl shadow-soft my-4',
        className
      )}
    >
      <Loader2 className="w-8 h-8 text-[#4f46e5] animate-spin mb-3" />
      <p className="text-xs sm:text-sm font-semibold text-[#464555]">{message}</p>
    </div>
  );
};
