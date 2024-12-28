import { useCallback } from 'react';
import { logging, LogLevel } from '../services/logging';
import { tracing } from '../services/tracing';
import { metrics } from '../services/metrics';

interface UseObservabilityOptions {
  componentName: string;
  enableTracing?: boolean;
  enableMetrics?: boolean;
}

export function useObservability({
  componentName,
  enableTracing = true,
  enableMetrics = true
}: UseObservabilityOptions) {
  const startOperation = useCallback((operationName: string) => {
    const spanId = enableTracing ? tracing.startSpan(`${componentName}.${operationName}`) : undefined;
    
    if (enableMetrics) {
      metrics.recordMetric('app_user_actions', 1, {
        action: operationName,
        component: componentName
      });
    }

    return spanId;
  }, [componentName, enableTracing, enableMetrics]);

  const endOperation = useCallback((spanId?: string, error?: Error) => {
    if (spanId && enableTracing) {
      tracing.endSpan(spanId, error);
    }

    if (error) {
      logging.error(`Operation failed in ${componentName}`, {
        error: error.message,
        stack: error.stack
      });
    }
  }, [componentName, enableTracing]);

  const logEvent = useCallback((level: LogLevel, message: string, context?: Record<string, any>) => {
    logging[level](`[${componentName}] ${message}`, context);
  }, [componentName]);

  const measurePerformance = useCallback((name: string, fn: () => any) => {
    const start = performance.now();
    const result = fn();
    const duration = performance.now() - start;

    if (enableMetrics) {
      metrics.recordMetric('app_performance_timing', duration, {
        type: 'custom',
        component: `${componentName}.${name}`
      });
    }

    return result;
  }, [componentName, enableMetrics]);

  return {
    startOperation,
    endOperation,
    logEvent,
    measurePerformance
  };
} 