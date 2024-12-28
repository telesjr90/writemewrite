import React, { useMemo } from 'react';
import { Line } from 'react-chartjs-2';
import { LogLevel } from '../../services/logging';

interface LogTrendChartProps {
  logs: Array<{
    timestamp: number;
    level: LogLevel;
  }>;
  timeRange: '1h' | '6h' | '24h' | '7d';
}

export const LogTrendChart: React.FC<LogTrendChartProps> = ({ logs, timeRange }) => {
  const chartData = useMemo(() => {
    const now = Date.now();
    const timeRangeMs = getTimeRangeInMs(timeRange);
    const startTime = now - timeRangeMs;
    const interval = timeRangeMs / 20; // 20 data points

    // Create time buckets
    const buckets: Record<string, Record<LogLevel, number>> = {};
    for (let time = startTime; time <= now; time += interval) {
      buckets[time] = {
        [LogLevel.ERROR]: 0,
        [LogLevel.WARN]: 0,
        [LogLevel.INFO]: 0,
        [LogLevel.DEBUG]: 0
      };
    }

    // Fill buckets
    logs.forEach(log => {
      if (log.timestamp < startTime) return;
      const bucketTime = Math.floor((log.timestamp - startTime) / interval) * interval + startTime;
      if (buckets[bucketTime]) {
        buckets[bucketTime][log.level]++;
      }
    });

    return {
      labels: Object.keys(buckets).map(time => 
        new Date(parseInt(time)).toLocaleTimeString()
      ),
      datasets: Object.values(LogLevel).map(level => ({
        label: level.toUpperCase(),
        data: Object.values(buckets).map(bucket => bucket[level]),
        borderColor: getLevelColor(level),
        backgroundColor: getLevelColor(level, 0.1),
        tension: 0.4,
        fill: true
      }))
    };
  }, [logs, timeRange]);

  const options = {
    responsive: true,
    scales: {
      y: {
        beginAtZero: true,
        stacked: true
      }
    },
    plugins: {
      tooltip: {
        mode: 'index',
        intersect: false
      }
    }
  };

  return (
    <div className="bg-white rounded-lg shadow p-4">
      <h3 className="text-sm font-medium mb-4">Log Trends</h3>
      <Line data={chartData} options={options} />
    </div>
  );
};

function getLevelColor(level: LogLevel, alpha = 1): string {
  switch (level) {
    case LogLevel.ERROR: return `rgba(239, 68, 68, ${alpha})`;
    case LogLevel.WARN: return `rgba(245, 158, 11, ${alpha})`;
    case LogLevel.INFO: return `rgba(59, 130, 246, ${alpha})`;
    case LogLevel.DEBUG: return `rgba(107, 114, 128, ${alpha})`;
  }
}

function getTimeRangeInMs(range: string): number {
  switch (range) {
    case '1h': return 60 * 60 * 1000;
    case '6h': return 6 * 60 * 60 * 1000;
    case '24h': return 24 * 60 * 60 * 1000;
    case '7d': return 7 * 24 * 60 * 60 * 1000;
    default: return 60 * 60 * 1000;
  }
} 