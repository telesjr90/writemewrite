import { useState, useCallback } from 'react';
import { v4 as uuidv4 } from 'uuid';

interface PerformanceMeasurement {
  id: string;
  operation: string;
  startTime: number;
  endTime?: number;
  duration?: number;
  memory?: {
    usedJSHeapSize: number;
    totalJSHeapSize: number;
    jsHeapSizeLimit: number;
  };
}

export const usePerformanceMonitor = () => {
  const [measurements, setMeasurements] = useState<PerformanceMeasurement[]>([]);

  const startMeasurement = useCallback((operation: string): string => {
    const id = uuidv4();
    const measurement: PerformanceMeasurement = {
      id,
      operation,
      startTime: performance.now(),
      memory: (performance as any).memory ? {
        usedJSHeapSize: (performance as any).memory.usedJSHeapSize,
        totalJSHeapSize: (performance as any).memory.totalJSHeapSize,
        jsHeapSizeLimit: (performance as any).memory.jsHeapSizeLimit
      } : undefined
    };

    setMeasurements(prev => [...prev, measurement]);
    return id;
  }, []);

  const endMeasurement = useCallback((id: string) => {
    const endTime = performance.now();
    
    setMeasurements(prev => prev.map(m => {
      if (m.id === id) {
        const duration = endTime - m.startTime;
        return {
          ...m,
          endTime,
          duration,
          memory: (performance as any).memory ? {
            usedJSHeapSize: (performance as any).memory.usedJSHeapSize,
            totalJSHeapSize: (performance as any).memory.totalJSHeapSize,
            jsHeapSizeLimit: (performance as any).memory.jsHeapSizeLimit
          } : undefined
        };
      }
      return m;
    }));
  }, []);

  return {
    startMeasurement,
    endMeasurement,
    measurements
  };
}; 