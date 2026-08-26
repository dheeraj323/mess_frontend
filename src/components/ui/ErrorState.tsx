import React from 'react';
import { cn } from '@/lib/utils';
import { AlertCircle, RefreshCw } from 'lucide-react';
import { Button } from './Button';
import { Typography } from './Typography';

export interface ErrorStateProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
  className?: string;
}

export const ErrorState: React.FC<ErrorStateProps> = ({
  title = 'Something went wrong',
  message = 'Unable to load information. Please check your connection and try again.',
  onRetry,
  className,
}) => {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center p-8 text-center bg-red-50/60 border border-red-200 rounded-xl my-4',
        className
      )}
    >
      <div className="w-12 h-12 flex items-center justify-center bg-red-600 text-white rounded-full mb-3 shadow-xs">
        <AlertCircle className="w-6 h-6" />
      </div>
      <Typography variant="h4" color="error">
        {title}
      </Typography>
      <Typography variant="body-small" color="error" className="max-w-md mt-1 mb-5">
        {message}
      </Typography>
      {onRetry && (
        <Button
          variant="danger"
          size="sm"
          onClick={onRetry}
          leftIcon={<RefreshCw className="w-3.5 h-3.5" />}
        >
          Try Again
        </Button>
      )}
    </div>
  );
};
