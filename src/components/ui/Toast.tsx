import React from 'react';
import { cn } from '@/lib/utils';
import { CheckCircle2, AlertTriangle, XCircle, Info, X } from 'lucide-react';
import { Typography } from './Typography';

export interface ToastProps {
  type?: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message?: string;
  onClose?: () => void;
  className?: string;
}

export const Toast: React.FC<ToastProps> = ({
  type = 'info',
  title,
  message,
  onClose,
  className,
}) => {
  const icons = {
    success: <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />,
    error: <XCircle className="w-5 h-5 text-red-600 shrink-0" />,
    warning: <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />,
    info: <Info className="w-5 h-5 text-blue-600 shrink-0" />,
  };

  const containerStyles = {
    success: 'bg-white border-emerald-200 border-l-4 border-l-emerald-600',
    error: 'bg-white border-red-200 border-l-4 border-l-red-600',
    warning: 'bg-white border-amber-200 border-l-4 border-l-amber-600',
    info: 'bg-white border-blue-200 border-l-4 border-l-blue-600',
  };

  return (
    <div
      className={cn(
        'flex items-start justify-between gap-3 p-4 rounded-xl shadow-floating border border-slate-200 transition-all duration-200 animate-in slide-in-from-top-2',
        containerStyles[type],
        className
      )}
    >
      <div className="flex items-start gap-3">
        {icons[type]}
        <div>
          <Typography variant="h6" color="primary" className="font-bold">
            {title}
          </Typography>
          {message && (
            <Typography variant="caption" color="secondary" className="mt-0.5 block">
              {message}
            </Typography>
          )}
        </div>
      </div>
      {onClose && (
        <button
          onClick={onClose}
          className="p-1 text-slate-400 hover:text-slate-900 hover:bg-slate-100 rounded transition-colors cursor-pointer"
          aria-label="Close notification"
        >
          <X className="w-4 h-4" />
        </button>
      )}
    </div>
  );
};
