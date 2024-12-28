import { useEffect } from 'react';
import { monitoring } from '../services/monitoring';

interface UseMonitoringOptions {
  componentName: string;
  trackEvents?: boolean;
  trackMetrics?: boolean;
  trackErrors?: boolean;
}

export function useMonitoring({
  componentName,
  trackEvents = true,
  trackMetrics = true,
  trackErrors = true
}: UseMonitoringOptions) {
  useEffect(() => {
    // Log component mount
    monitoring.logEvent('component_mounted', { componentName });

    return () => {
      monitoring.logEvent('component_unmounted', { componentName });
    };
  }, [componentName]);

  const logComponentEvent = (eventName: string, data?: Record<string, any>) => {
    if (trackEvents) {
      monitoring.logEvent(`${componentName}_${eventName}`, data);
    }
  };

  const logComponentError = (error: Error, context?: Record<string, any>) => {
    if (trackErrors) {
      monitoring.logError(`${componentName}_error`, error);
    }
  };

  const logComponentMetric = (name: string, value: number) => {
    if (trackMetrics) {
      monitoring.logMetrics(`${componentName}_${name}`, {
        value,
        timestamp: Date.now()
      });
    }
  };

  return {
    logEvent: logComponentEvent,
    logError: logComponentError,
    logMetric: logComponentMetric
  };
} 