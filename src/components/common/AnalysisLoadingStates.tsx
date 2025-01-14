import React from 'react';

interface LoadingSpinnerProps {
  size?: 'small' | 'medium' | 'large';
  color?: string;
}

export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  size = 'medium',
  color = 'currentColor'
}) => {
  const sizeClass = {
    small: 'w-4 h-4',
    medium: 'w-8 h-8',
    large: 'w-12 h-12'
  }[size];

  return (
    <div className={`inline-block animate-spin ${sizeClass}`}>
      <svg
        className="text-current"
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <circle
          className="opacity-25"
          cx="12"
          cy="12"
          r="10"
          stroke={color}
          strokeWidth="4"
        />
        <path
          className="opacity-75"
          fill={color}
          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
        />
      </svg>
    </div>
  );
};

interface ProgressBarProps {
  progress: number;
  color?: string;
  height?: number;
  showLabel?: boolean;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
  progress,
  color = 'var(--primary)',
  height = 4,
  showLabel = true
}) => {
  const percentage = Math.min(100, Math.max(0, progress * 100));

  return (
    <div className="w-full">
      <div
        className="w-full bg-gray-200 rounded-full overflow-hidden"
        style={{ height }}
      >
        <div
          className="transition-all duration-300 ease-in-out"
          style={{
            width: `${percentage}%`,
            height,
            backgroundColor: color
          }}
        />
      </div>
      {showLabel && (
        <div className="text-sm text-gray-600 mt-1 text-right">
          {percentage.toFixed(1)}%
        </div>
      )}
    </div>
  );
};

interface ErrorDisplayProps {
  error: Error;
  retry?: () => void;
}

export const ErrorDisplay: React.FC<ErrorDisplayProps> = ({ error, retry }) => (
  <div className="rounded-lg bg-error/10 p-4 text-error">
    <div className="flex items-start">
      <div className="flex-shrink-0">
        <svg
          className="h-5 w-5"
          viewBox="0 0 20 20"
          fill="currentColor"
        >
          <path
            fillRule="evenodd"
            d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
            clipRule="evenodd"
          />
        </svg>
      </div>
      <div className="ml-3">
        <h3 className="text-sm font-medium">Error</h3>
        <div className="mt-2 text-sm">
          <p>{error.message}</p>
        </div>
        {retry && (
          <div className="mt-4">
            <button
              type="button"
              className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-white bg-error hover:bg-error/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-error"
              onClick={retry}
            >
              Try again
            </button>
          </div>
        )}
      </div>
    </div>
  </div>
);

interface LoadingOverlayProps {
  message?: string;
  progress?: number;
}

export const LoadingOverlay: React.FC<LoadingOverlayProps> = ({
  message = 'Loading...',
  progress
}) => (
  <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
    <div className="bg-white rounded-lg p-6 max-w-sm w-full mx-4">
      <div className="text-center">
        <LoadingSpinner size="large" />
        <p className="mt-4 text-gray-600">{message}</p>
        {progress !== undefined && (
          <div className="mt-4">
            <ProgressBar progress={progress} />
          </div>
        )}
      </div>
    </div>
  </div>
);

interface LoadingStateProps {
  type: 'spinner' | 'progress' | 'error' | 'overlay';
  error?: Error;
  progress?: number;
  message?: string;
  retry?: () => void;
}

export const LoadingState: React.FC<LoadingStateProps> = ({
  type,
  error,
  progress,
  message,
  retry
}) => {
  switch (type) {
    case 'spinner':
      return (
        <div className="flex justify-center p-4">
          <LoadingSpinner />
        </div>
      );
    case 'progress':
      return (
        <div className="p-4">
          <ProgressBar progress={progress || 0} />
          {message && (
            <p className="text-sm text-gray-600 mt-2">{message}</p>
          )}
        </div>
      );
    case 'error':
      return error ? <ErrorDisplay error={error} retry={retry} /> : null;
    case 'overlay':
      return <LoadingOverlay message={message} progress={progress} />;
    default:
      return null;
  }
}; 