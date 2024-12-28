import React, { useCallback, useEffect } from 'react';
import { useOptimizedState } from '../../hooks/useOptimizedState';
import { TraceViewer } from './TraceViewer';
import { MetricsChart } from './MetricsChart';
import { LogViewer } from './LogViewer';
import { performanceMonitor } from '../../performance/monitor';
import { logger } from '../../logging/config';

type TabType = 'traces' | 'metrics' | 'logs';

export const ObservabilityDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useOptimizedState<TabType>('traces', {
    memoize: true,
    onBatchComplete: (updates) => {
      logger.debug('Tab changed', { from: updates[0], to: updates[1] });
      performanceMonitor.trackInteraction('ObservabilityDashboard', 'tabChange', performance.now());
    }
  });

  const [refreshInterval, setRefreshInterval] = useOptimizedState<number>(30000, {
    memoize: true,
    onBatchComplete: (updates) => {
      logger.debug('Refresh interval changed', { from: updates[0], to: updates[1] });
    }
  });

  const handleTabChange = useCallback((tab: TabType) => {
    setActiveTab(tab, 'high'); // Use high priority for UI interactions
  }, [setActiveTab]);

  const handleRefreshIntervalChange = useCallback((event: React.ChangeEvent<HTMLSelectElement>) => {
    setRefreshInterval(Number(event.target.value));
  }, [setRefreshInterval]);

  useEffect(() => {
    const interval = setInterval(() => {
      // Auto-refresh data based on the selected interval
      logger.debug('Auto-refreshing data', { activeTab, refreshInterval });
      performanceMonitor.trackInteraction('ObservabilityDashboard', 'autoRefresh', performance.now());
    }, refreshInterval);

    return () => clearInterval(interval);
  }, [refreshInterval, activeTab]);

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <div className="space-x-4">
          <button
            onClick={() => handleTabChange('traces')}
            className={`px-4 py-2 rounded ${
              activeTab === 'traces' ? 'bg-blue-500 text-white' : 'bg-gray-100'
            }`}
          >
            Traces
          </button>
          <button
            onClick={() => handleTabChange('metrics')}
            className={`px-4 py-2 rounded ${
              activeTab === 'metrics' ? 'bg-blue-500 text-white' : 'bg-gray-100'
            }`}
          >
            Metrics
          </button>
          <button
            onClick={() => handleTabChange('logs')}
            className={`px-4 py-2 rounded ${
              activeTab === 'logs' ? 'bg-blue-500 text-white' : 'bg-gray-100'
            }`}
          >
            Logs
          </button>
        </div>
        <select
          value={refreshInterval}
          onChange={handleRefreshIntervalChange}
          className="px-2 py-1 border rounded"
        >
          <option value={5000}>5s</option>
          <option value={15000}>15s</option>
          <option value={30000}>30s</option>
          <option value={60000}>1m</option>
        </select>
      </div>

      {activeTab === 'traces' && <TraceViewer />}
      {activeTab === 'metrics' && <MetricsChart />}
      {activeTab === 'logs' && <LogViewer />}
    </div>
  );
}; 