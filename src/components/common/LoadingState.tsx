import { Loader2 } from 'lucide-react';
import React from 'react';
import { AccessibilityManager } from '../../accessibility/AccessibilityManager';

interface LoadingStateProps {
  message?: string;
  progress?: number;
  ariaLabel?: string;
}

export const LoadingState: React.FC<LoadingStateProps> = ({
  message = 'Loading...',
  progress,
  ariaLabel,
}) => {
  const accessibility = AccessibilityManager.getInstance();

  React.useEffect(() => {
    if (progress !== undefined) {
      accessibility.announce(`${message} ${progress}% complete`, 'polite');
    } else {
      accessibility.announce(message, 'polite');
    }
  }, [message, progress]);

  return (
    <div
      role="status"
      aria-label={ariaLabel || message}
      aria-live="polite"
      className="flex items-center justify-center h-64"
    >
      <div className="flex flex-col items-center gap-4">
        <Loader2
          className="w-6 h-6 text-blue-500 animate-spin"
          aria-hidden="true"
        />
        <div className="text-sm text-gray-600">{message}</div>
        {progress !== undefined && (
          <>
            <div
              role="progressbar"
              aria-valuenow={progress}
              aria-valuemin={0}
              aria-valuemax={100}
              className="w-48 h-2 bg-gray-200 rounded-full overflow-hidden"
            >
              <div
                className="h-full bg-blue-500 transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
            <div className="text-xs text-gray-500">{progress}% complete</div>
          </>
        )}
      </div>
    </div>
  );
};
