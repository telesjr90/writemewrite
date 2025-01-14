import { observer } from 'mobx-react-lite';
import React, { useEffect, useState } from 'react';

interface PerformanceMetrics {
  firstPaint: number;
  timeToInteractive: number;
  layoutShift: number;
  frameRate: number;
  memoryUsage?: number;
}

interface Props {
  onMetricsUpdate?: (metrics: PerformanceMetrics) => void;
}

export const PerformanceMonitor: React.FC<Props> = observer(
  ({ onMetricsUpdate }) => {
    const [metrics, setMetrics] = useState<PerformanceMetrics>({
      firstPaint: 0,
      timeToInteractive: 0,
      layoutShift: 0,
      frameRate: 0,
    });

    useEffect(() => {
      // Measure First Paint
      const paintEntries = performance.getEntriesByType('paint');
      const firstPaint =
        paintEntries.find(entry => entry.name === 'first-paint')?.startTime ||
        0;

      // Measure Time to Interactive (using the first input delay as a proxy)
      const onFirstInput = (entry: PerformanceEventTiming) => {
        setMetrics(prev => ({
          ...prev,
          timeToInteractive: entry.processingStart - entry.startTime,
        }));
      };

      // Measure Layout Shifts
      let cumulativeLayoutShift = 0;
      const layoutShiftObserver = new PerformanceObserver(list => {
        for (const entry of list.getEntries()) {
          if (!entry.hadRecentInput) {
            cumulativeLayoutShift += (entry as any).value;
            setMetrics(prev => ({
              ...prev,
              layoutShift: cumulativeLayoutShift,
            }));
          }
        }
      });

      // Measure Frame Rate
      let frames = 0;
      let lastTime = performance.now();
      const measureFrameRate = () => {
        frames++;
        const currentTime = performance.now();
        if (currentTime - lastTime > 1000) {
          setMetrics(prev => ({
            ...prev,
            frameRate: frames,
          }));
          frames = 0;
          lastTime = currentTime;
        }
        requestAnimationFrame(measureFrameRate);
      };

      // Setup observers
      const fid = new PerformanceObserver(list => {
        list.getEntries().forEach(onFirstInput);
      });

      try {
        layoutShiftObserver.observe({ entryTypes: ['layout-shift'] });
        fid.observe({ entryTypes: ['first-input'] });
        requestAnimationFrame(measureFrameRate);

        // Set initial first paint
        setMetrics(prev => ({
          ...prev,
          firstPaint,
        }));
      } catch (error) {
        console.error('Performance monitoring error:', error);
      }

      return () => {
        try {
          layoutShiftObserver.disconnect();
          fid.disconnect();
        } catch (error) {
          console.error('Error disconnecting observers:', error);
        }
      };
    }, []);

    useEffect(() => {
      onMetricsUpdate?.(metrics);
    }, [metrics, onMetricsUpdate]);

    return null; // This is a monitoring component, no UI needed
  }
);

PerformanceMonitor.displayName = 'PerformanceMonitor';
