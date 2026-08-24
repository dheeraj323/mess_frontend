import React from 'react';
import { cn } from '@/lib/utils';
import { CheckCircle2, AlertTriangle, XCircle, Info, X } from 'lucide-react';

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
    success: <CheckCircle2 className="w-5 h-5 text-[#006c49] shrink-0" />,
    error: <XCircle className="w-5 h-5 text-[#ba1a1a] shrink-0" />,
    warning: <AlertTriangle className="w-5 h-5 text-[#d97706] shrink-0" />,
    info: <Info className="w-5 h-5 text-[#4f46e5] shrink-0" />,
  };

  const containerStyles = {
    success: 'bg-white border-[#006c49]/40 border-l-4 border-l-[#006c49]',
    error: 'bg-white border-[#ba1a1a]/40 border-l-4 border-l-[#ba1a1a]',
    warning: 'bg-white border-[#d97706]/40 border-l-4 border-l-[#d97706]',
    info: 'bg-white border-[#4f46e5]/40 border-l-4 border-l-[#4f46e5]',
  };

  return (
    <div
      className={cn(
        'flex items-start justify-between gap-3 p-4 rounded-xl shadow-floating border border-[#e2e8f0] transition-all duration-200 animate-in slide-in-from-top-2',
        containerStyles[type],
        className
      )}
    >
      <div className="flex items-start gap-3">
        {icons[type]}
        <div>
          <h4 className="text-sm font-bold text-[#0b1c30]">{title}</h4>
          {message && <p className="text-xs text-[#464555] mt-0.5">{message}</p>}
        </div>
      </div>
      {onClose && (
        <button
          onClick={onClose}
          className="p-1 text-[#777587] hover:text-[#0b1c30] hover:bg-[#eff4ff] rounded transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      )}
    </div>
  );
};
