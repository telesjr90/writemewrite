import React, { useCallback, useEffect } from 'react';
import { performanceMonitor } from '../../performance/monitor';
import { logger } from '../../logging/config';
import { useOptimizedState } from '../../hooks/useOptimizedState';
import { Line } from 'react-chartjs-2';

interface PerformanceAlert {
  type: 'warning' | 'error';
  metric: string;
  value: number;
  threshold: number;
  timestamp: number;
  message: string;
}

interface InteractionMetric {
  averageDuration: number;
  count: number;
  fastest: number;
  slowest: number;
}

interface PerformanceMetrics {
  fps: number;
  memory: {
    usedJSHeapSize: number;
    jsHeapSizeLimit: number;
  };
  timing: {
    fcp: number;
    lcp: number;
    fid: number;
    cls: number;
  };
  interactions: Record<string, InteractionMetric>;
}

export const PerformanceDashboard: React.FC = () => {
  const [metrics, setMetrics] = useOptimizedState<PerformanceMetrics>({
    fps: 0,
    memory: {
      usedJSHeapSize: 0,
      jsHeapSizeLimit: 0
    },
    timing: {
      fcp: 0,
      lcp: 0,
      fid: 0,
      cls: 0
    },
    interactions: {}
  }, {
    batchTimeMs: 1000, // Update metrics every second
    memoize: true,
    onBatchComplete: (updates) => {
      logger.debug('Performance metrics updated', { updates });
    }
  });

  const [selectedMetric, setSelectedMetric] = useOptimizedState<string>('all', {
    memoize: true
  });

  const [alerts, setAlerts] = useOptimizedState<PerformanceAlert[]>([], {
    memoize: true,
    isEqual: (prev, next) => {
      if (prev.length !== next.length) return false;
      return prev.every((alert, i) => alert.timestamp === next[i].timestamp);
    }
  });

  const handleMetricChange = useCallback((event: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedMetric(event.target.value);
  }, [setSelectedMetric]);

  const checkThresholds = useCallback((newMetrics: PerformanceMetrics) => {
    const newAlerts: PerformanceAlert[] = [];

    // Check FPS
    if (newMetrics.fps < 30) {
      newAlerts.push({
        type: newMetrics.fps < 20 ? 'error' : 'warning',
        metric: 'fps',
        value: newMetrics.fps,
        threshold: 30,
        timestamp: Date.now(),
        message: `Low FPS detected: ${newMetrics.fps}`
      });
    }

    // Check memory usage
    const memoryUsagePercent = (newMetrics.memory.usedJSHeapSize / newMetrics.memory.jsHeapSizeLimit) * 100;
    if (memoryUsagePercent > 80) {
      newAlerts.push({
        type: memoryUsagePercent > 90 ? 'error' : 'warning',
        metric: 'memory',
        value: memoryUsagePercent,
        threshold: 80,
        timestamp: Date.now(),
        message: `High memory usage: ${memoryUsagePercent.toFixed(1)}%`
      });
    }

    if (newAlerts.length > 0) {
      setAlerts(prev => [...prev, ...newAlerts]);
    }
  }, [setAlerts]);

  useEffect(() => {
    const updateMetrics = () => {
      const newMetrics = performanceMonitor.getMetrics();
      setMetrics(newMetrics, 'high'); // Use high priority for performance metrics
      checkThresholds(newMetrics);
    };

    updateMetrics();
    const interval = setInterval(updateMetrics, 1000);

    return () => clearInterval(interval);
  }, [setMetrics, checkThresholds]);

  return (
    <div className="bg-white p-6 rounded-lg shadow">
      <header className="mb-6">
        <h2 className="text-xl font-semibold text-gray-900">Performance Metrics</h2>
        <div className="mt-2">
          <select
            value={selectedMetric}
            onChange={handleMetricChange}
            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
          >
            <option value="all">All Metrics</option>
            <option value="fps">FPS</option>
            <option value="memory">Memory</option>
            <option value="timing">Timing</option>
            <option value="interactions">Interactions</option>
          </select>
        </div>
      </header>

      {/* Alerts */}
      {alerts.length > 0 && (
        <div className="mb-6 space-y-2">
          {alerts.map((alert, index) => (
            <div
              key={`${alert.metric}-${alert.timestamp}`}
              className={`p-4 rounded-lg ${
                alert.type === 'error' ? 'bg-red-50 text-red-700' : 'bg-yellow-50 text-yellow-700'
              }`}
            >
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <h3 className="text-sm font-medium">{alert.message}</h3>
                  <p className="mt-1 text-sm opacity-75">
                    Threshold: {alert.threshold} | Current: {alert.value.toFixed(1)}
                  </p>
                </div>
                <button
                  onClick={() => setAlerts(prev => prev.filter((_, i) => i !== index))}
                  className="ml-4 text-sm font-medium opacity-75 hover:opacity-100"
                >
                  Dismiss
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* FPS */}
        {(selectedMetric === 'all' || selectedMetric === 'fps') && (
          <div className="p-4 bg-white rounded-lg shadow">
            <h3 className="text-sm font-medium text-gray-500">FPS</h3>
            <div className="mt-2 flex items-baseline">
              <p className="text-2xl font-semibold">{metrics.fps}</p>
              <p className="ml-2 text-sm text-gray-500">frames/sec</p>
            </div>
          </div>
        )}

        {/* Memory Usage */}
        {(selectedMetric === 'all' || selectedMetric === 'memory') && (
          <div className="p-4 bg-white rounded-lg shadow">
            <h3 className="text-sm font-medium text-gray-500">Memory Usage</h3>
            <div className="mt-2 flex items-baseline">
              <p className="text-2xl font-semibold">
                {Math.round((metrics.memory.usedJSHeapSize / metrics.memory.jsHeapSizeLimit) * 100)}%
              </p>
              <p className="ml-2 text-sm text-gray-500">of total</p>
            </div>
            <div className="mt-1 text-xs text-gray-400">
              {Math.round(metrics.memory.usedJSHeapSize / 1024 / 1024)}MB / {Math.round(metrics.memory.jsHeapSizeLimit / 1024 / 1024)}MB
            </div>
          </div>
        )}
      </div>
    </div>
  );
}; 