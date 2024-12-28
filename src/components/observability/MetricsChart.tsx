import React, { useState, useMemo } from 'react';
import { Line } from 'react-chartjs-2';
import { metrics } from '../../services/metrics';

export const MetricsChart: React.FC = () => {
  const [selectedMetric, setSelectedMetric] = useState<string>();
  const [timeRange, setTimeRange] = useState<'1h' | '6h' | '24h' | '7d'>('1h');

  const allMetrics = metrics.getMetrics();
  const metricNames = useMemo(() => 
    Array.from(new Set(allMetrics.map(m => m.name))),
    [allMetrics]
  );

  const chartData = useMemo(() => {
    if (!selectedMetric) return null;

    const metricData = allMetrics.filter(m => m.name === selectedMetric);
    const timeLimit = Date.now() - getTimeRangeInMs(timeRange);
    const filteredData = metricData.filter(m => m.timestamp >= timeLimit);

    return {
      labels: filteredData.map(m => new Date(m.timestamp).toLocaleTimeString()),
      datasets: [{
        label: selectedMetric,
        data: filteredData.map(m => m.value),
        borderColor: 'rgb(59, 130, 246)',
        tension: 0.4
      }]
    };
  }, [selectedMetric, allMetrics, timeRange]);

  const getTimeRangeInMs = (range: string): number => {
    switch (range) {
      case '1h': return 60 * 60 * 1000;
      case '6h': return 6 * 60 * 60 * 1000;
      case '24h': return 24 * 60 * 60 * 1000;
      case '7d': return 7 * 24 * 60 * 60 * 1000;
      default: return 60 * 60 * 1000;
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <select
          value={selectedMetric}
          onChange={(e) => setSelectedMetric(e.target.value)}
          className="px-2 py-1 border rounded"
        >
          <option value="">Select Metric</option>
          {metricNames.map(name => (
            <option key={name} value={name}>{name}</option>
          ))}
        </select>
        <select
          value={timeRange}
          onChange={(e) => setTimeRange(e.target.value as any)}
          className="px-2 py-1 border rounded"
        >
          <option value="1h">Last Hour</option>
          <option value="6h">Last 6 Hours</option>
          <option value="24h">Last 24 Hours</option>
          <option value="7d">Last 7 Days</option>
        </select>
      </div>

      {chartData ? (
        <div className="bg-white rounded-lg shadow p-4">
          <Line
            data={chartData}
            options={{
              responsive: true,
              scales: {
                y: {
                  beginAtZero: true
                }
              }
            }}
          />
        </div>
      ) : (
        <div className="text-center text-gray-500">
          Select a metric to view data
        </div>
      )}
    </div>
  );
}; 