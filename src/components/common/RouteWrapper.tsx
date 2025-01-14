import React, { Component, Suspense, useEffect } from 'react';
import type { FC, ReactNode } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { performanceMonitor } from '../../performance/monitor';
import { logger } from '../../logging/config';
import { LoadingSpinner } from './LoadingSpinner';

interface RouteWrapperProps {
  children: ReactNode;
  routePath: string;
  prefetchPaths?: string[];
}

interface RouteErrorBoundaryState {
  hasError: boolean;
}

interface RouteErrorBoundaryProps {
  children: ReactNode;
}

class RouteErrorBoundary extends Component<RouteErrorBoundaryProps, RouteErrorBoundaryState> {
  constructor(props: RouteErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): RouteErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error): void {
    logger.error('Route loading failed', {
      error: error.message,
      stack: error.stack
    });
  }

  render(): ReactNode {
    if (this.state.hasError) {
      return (
        <div className="flex flex-col items-center justify-center h-64">
          <h2 className="text-xl font-semibold text-red-600 mb-4">
            Failed to load route
          </h2>
          <button
            onClick={() => {
              this.setState({ hasError: false });
              window.location.reload();
            }}
            className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
          >
            Retry
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

export const RouteWrapper: FC<RouteWrapperProps> = ({
  children,
  routePath,
  prefetchPaths = []
}) => {
  const location = useLocation();
  const navigate = useNavigate();
  const measurementId = `route-${routePath}`;

  useEffect(() => {
    performanceMonitor.startMeasurement(measurementId);

    return () => {
      performanceMonitor.endMeasurement(measurementId);
      const metrics = performanceMonitor.getMetrics();
      const lastMetric = metrics[metrics.length - 1];

      logger.debug('Route loaded', {
        path: routePath,
        loadTime: lastMetric?.duration
      });
    };
  }, [routePath]);

  useEffect(() => {
    // Prefetch likely-to-be-visited routes
    prefetchPaths.forEach(path => {
      const link = document.createElement('link');
      link.rel = 'prefetch';
      link.href = path;
      document.head.appendChild(link);
    });
  }, [prefetchPaths]);

  return (
    <RouteErrorBoundary>
      <Suspense
        fallback={
          <div className="flex items-center justify-center h-64">
            <LoadingSpinner />
          </div>
        }
      >
        {children}
      </Suspense>
    </RouteErrorBoundary>
  );
}; 