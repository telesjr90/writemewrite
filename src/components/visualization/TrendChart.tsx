import React, { useMemo } from 'react';
import { Line } from 'react-chartjs-2';
import { Trend } from '../../types/trend';
import { usePerformanceMonitor } from '../../hooks/usePerformanceMonitor';
import { monitoring } from '../../services/monitoring';

interface TrendChartProps {
  trends: Trend[];
  selectedMetric: string | null;
  onMetricSelect: (metricId: string | null) => void;
}

export const TrendChart: React.FC<TrendChartProps> = ({
  trends,
  selectedMetric,
  onMetricSelect
}) => {
  usePerformanceMonitor('TrendChart');

  // Process chart data
  const chartData = useMemo(() => {
    // Sort data points by timestamp
    const sortedTrends = trends.map(trend => ({
      ...trend,
      dataPoints: [...trend.dataPoints].sort((a, b) => 
        a.timestamp.getTime() - b.timestamp.getTime()
      )
    }));

    return {
      labels: sortedTrends[0]?.dataPoints.map(point => 
        new Date(point.timestamp).toLocaleDateString()
      ) || [],
      datasets: sortedTrends.map(trend => ({
        label: trend.name,
        data: trend.dataPoints.map(point => point.value),
        borderColor: trend.direction === 'increasing' ? 'rgb(16, 185, 129)' : // green
                    trend.direction === 'decreasing' ? 'rgb(239, 68, 68)' : // red
                    'rgb(59, 130, 246)', // blue
        backgroundColor: trend.direction === 'increasing' ? 'rgba(16, 185, 129, 0.1)' :
                        trend.direction === 'decreasing' ? 'rgba(239, 68, 68, 0.1)' :
                        'rgba(59, 130, 246, 0.1)',
        borderWidth: trend.metricId === selectedMetric ? 3 : 1,
        tension: 0.4,
        fill: true,
        pointRadius: 4,
        pointHoverRadius: 6
      }))
    };
  }, [trends, selectedMetric]);

  const options = {
    responsive: true,
    interaction: {
      mode: 'index' as const,
      intersect: false
    },
    plugins: {
      legend: {
        position: 'top' as const
      },
      tooltip: {
        callbacks: {
          afterBody: (context: any) => {
            const trend = trends[context[0].datasetIndex];
            const point = trend.dataPoints[context[0].dataIndex];
            return [
              `Direction: ${trend.direction}`,
              `Confidence: ${(trend.confidence * 100).toFixed(1)}%`,
              trend.seasonality && `Seasonality: ${trend.seasonality.pattern} (${(trend.seasonality.strength * 100).toFixed(1)}%)`,
              `Volatility: ${(point.volatility * 100).toFixed(1)}%`
            ].filter(Boolean);
          }
        }
      }
    },
    scales: {
      x: {
        title: {
          display: true,
          text: 'Time'
        }
      },
      y: {
        beginAtZero: true,
        title: {
          display: true,
          text: 'Value'
        }
      }
    },
    onClick: (event: any, elements: any) => {
      if (elements.length > 0) {
        const trend = trends[elements[0].datasetIndex];
        onMetricSelect(trend.metricId === selectedMetric ? null : trend.metricId);
        monitoring.logEvent('trend_chart_clicked', {
          trendId: trend.id,
          metricId: trend.metricId
        });
      }
    }
  };

  return (
    <div className="relative">
      <Line 
        data={chartData} 
        options={options}
        aria-label="Trend analysis chart"
      />
      {trends.length === 0 && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-50 bg-opacity-90">
          <p className="text-gray-500">No trend data available</p>
        </div>
      )}
    </div>
  );
}; 