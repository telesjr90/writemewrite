import React from 'react';
import { usePerformanceMonitoring } from '../../hooks/usePerformanceMonitoring';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  ChartData,
  ChartOptions as ChartJSOptions,
  registerables
} from 'chart.js';

// Register ChartJS components
ChartJS.register(...registerables);

interface PerformanceAlert {
  type: 'apiLatency' | 'renderTime' | 'memoryUsage';
  message: string;
  value: number;
  threshold: number;
  timestamp: number;
}

interface PerformanceDashboardProps {
  customThresholds?: {
    apiLatency?: number;
    renderTime?: number;
    memoryUsage?: number;
  };
}

interface ExtendedChartOptions extends ChartJSOptions {
  plugins?: {
    legend?: {
      position?: 'top' | 'left' | 'bottom' | 'right';
    };
    tooltip?: {
      enabled?: boolean;
      mode?: 'index' | 'point' | 'nearest' | 'dataset';
      intersect?: boolean;
    };
  };
  scales?: {
    y?: {
      beginAtZero?: boolean;
      title?: {
        display?: boolean;
        text?: string;
      };
    };
  };
}

export const PerformanceDashboard = ({
  customThresholds
}: PerformanceDashboardProps): React.ReactElement => {
  const {
    metrics,
    alerts,
    clearAlerts,
    getRecentAlerts,
    thresholds
  } = usePerformanceMonitoring(customThresholds);

  const recentAlerts = getRecentAlerts(300); // Last 5 minutes

  const handleAlertDismiss = React.useCallback(() => {
    clearAlerts();
  }, [clearAlerts]);

  const chartData: ChartData = {
    labels: Array.from({ length: 12 }, (_, i) => `${5 * i}s ago`).reverse(),
    datasets: [
      {
        label: 'API Latency (ms)',
        data: Array(12).fill(metrics.apiLatency),
        borderColor: 'rgb(75, 192, 192)',
        tension: 0.4
      },
      {
        label: 'Render Time (ms)',
        data: Array(12).fill(metrics.renderTime),
        borderColor: 'rgb(153, 102, 255)',
        tension: 0.4
      },
      {
        label: 'Memory Usage (MB)',
        data: Array(12).fill(metrics.memoryUsage / 1024 / 1024),
        borderColor: 'rgb(255, 99, 132)',
        tension: 0.4
      }
    ]
  };

  const chartOptions: ExtendedChartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top',
      },
      tooltip: {
        enabled: true,
        mode: 'index',
        intersect: false
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        title: {
          display: true,
          text: 'Value'
        }
      }
    }
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-lg">
      <div className="mb-6">
        <h2 className="text-2xl font-bold mb-4">Performance Dashboard</h2>
        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className={`p-4 rounded-lg ${metrics.apiLatency > thresholds.apiLatency ? 'bg-red-100' : 'bg-green-100'}`}>
            <h3 className="text-lg font-semibold">API Latency</h3>
            <p className="text-2xl">{metrics.apiLatency.toFixed(2)}ms</p>
            <p className="text-sm text-gray-600">Threshold: {thresholds.apiLatency}ms</p>
          </div>
          <div className={`p-4 rounded-lg ${metrics.renderTime > thresholds.renderTime ? 'bg-red-100' : 'bg-green-100'}`}>
            <h3 className="text-lg font-semibold">Render Time</h3>
            <p className="text-2xl">{metrics.renderTime.toFixed(2)}ms</p>
            <p className="text-sm text-gray-600">Threshold: {thresholds.renderTime}ms</p>
          </div>
          <div className={`p-4 rounded-lg ${metrics.memoryUsage > thresholds.memoryUsage ? 'bg-red-100' : 'bg-green-100'}`}>
            <h3 className="text-lg font-semibold">Memory Usage</h3>
            <p className="text-2xl">{(metrics.memoryUsage / 1024 / 1024).toFixed(2)}MB</p>
            <p className="text-sm text-gray-600">Threshold: {thresholds.memoryUsage / 1024 / 1024}MB</p>
          </div>
        </div>
      </div>

      <div className="mb-6">
        <h3 className="text-xl font-semibold mb-4">Performance Trends</h3>
        <div className="h-64">
          <Line data={chartData} options={chartOptions} />
        </div>
      </div>

      <div>
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xl font-semibold">Recent Alerts</h3>
          {recentAlerts.length > 0 && (
            <button
              onClick={handleAlertDismiss}
              className="px-4 py-2 bg-gray-200 text-gray-700 rounded hover:bg-gray-300 transition-colors"
            >
              Clear Alerts
            </button>
          )}
        </div>
        <div className="space-y-2">
          {recentAlerts.length === 0 ? (
            <p className="text-gray-600">No recent alerts</p>
          ) : (
            recentAlerts.map((alert: PerformanceAlert, index: number) => (
              <div
                key={`${alert.type}-${alert.timestamp}-${index}`}
                className="p-4 bg-yellow-100 rounded-lg"
              >
                <p className="font-medium">{alert.message}</p>
                <p className="text-sm text-gray-600">
                  {new Date(alert.timestamp).toLocaleTimeString()}
                </p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}; 