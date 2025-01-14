import { Button } from '@novo/elements';
import React from 'react';
import { ErrorBoundary } from '../../../infrastructure/error-handling/ErrorBoundary';
import { metrics } from '../../../infrastructure/observability/monitoring';

interface Props {
  children: React.ReactNode;
  onRetry?: () => void;
}

export function AnalysisErrorBoundary({ children, onRetry }: Props) {
  const handleError = (error: Error) => {
    metrics.recordMetric('analysis_error', 1, {
      error: error.name,
      message: error.message,
    });
  };

  const renderFallback = (error: Error) => (
    <div className="p-4 rounded-lg bg-red-50 border border-red-100">
      <h3 className="text-lg font-semibold text-red-800 mb-2">
        Analysis Error
      </h3>
      <p className="text-red-600 mb-4">
        {error.message || 'An error occurred while analyzing your text.'}
      </p>
      <div className="flex gap-2">
        <Button theme="primary" onClick={onRetry} icon="refresh">
          Retry Analysis
        </Button>
        <Button
          theme="secondary"
          onClick={() => window.location.reload()}
          icon="refresh-o"
        >
          Reload Page
        </Button>
      </div>
    </div>
  );

  return (
    <ErrorBoundary
      onError={handleError}
      fallback={renderFallback}
      resetKeys={[onRetry]}
    >
      {children}
    </ErrorBoundary>
  );
}
