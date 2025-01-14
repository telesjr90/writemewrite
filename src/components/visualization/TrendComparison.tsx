import React, { useMemo } from 'react';
import { Scatter } from 'react-chartjs-2';
import { Trend, TrendCorrelation } from '../../types/trend';
import { usePerformanceMonitor } from '../../hooks/usePerformanceMonitor';
import { monitoring } from '../../services/monitoring';

interface TrendComparisonProps {
  trends: Trend[];
  correlations: TrendCorrelation[];
  selectedMetric: string | null;
}

export const TrendComparison: React.FC<TrendComparisonProps> = ({
  trends,
  correlations,
  selectedMetric
}) => {
  usePerformanceMonitor('TrendComparison');

  // Process correlation data
  const processedData = useMemo(() => {
    let filteredCorrelations = correlations;
    if (selectedMetric) {
      filteredCorrelations = correlations.filter(c => 
        c.sourceId === selectedMetric || c.targetId === selectedMetric
      );
    }

    // Group correlations by significance
    const bySignificance = filteredCorrelations.reduce((acc, corr) => {
      const level = corr.significance >= 0.8 ? 'high' :
                    corr.significance >= 0.5 ? 'medium' : 'low';
      acc[level] = (acc[level] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return { filteredCorrelations, bySignificance };
  }, [correlations, selectedMetric]);

  // Create scatter plot data
  const chartData = useMemo(() => {
    return {
      datasets: processedData.filteredCorrelations.map(correlation => {
        const sourceTrend = trends.find(t => t.id === correlation.sourceId);
        const targetTrend = trends.find(t => t.id === correlation.targetId);
        
        if (!sourceTrend || !targetTrend) return null;

        // Create paired data points
        const points = sourceTrend.dataPoints.map((_, index) => ({
          x: sourceTrend.dataPoints[index].value,
          y: targetTrend.dataPoints[Math.min(index + (correlation.lag || 0), targetTrend.dataPoints.length - 1)].value
        }));

        return {
          label: `${sourceTrend.name} vs ${targetTrend.name}`,
          data: points,
          backgroundColor: correlation.direction === 'positive' ? 
            'rgba(16, 185, 129, 0.5)' : // green
            'rgba(239, 68, 68, 0.5)',   // red
          borderColor: correlation.direction === 'positive' ?
            'rgb(16, 185, 129)' :
            'rgb(239, 68, 68)',
          borderWidth: correlation.sourceId === selectedMetric || correlation.targetId === selectedMetric ? 2 : 1,
          pointRadius: 4,
          pointHoverRadius: 6
        };
      }).filter(Boolean)
    };
  }, [trends, processedData.filteredCorrelations, selectedMetric]);

  const options = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top' as const
      },
      tooltip: {
        callbacks: {
          afterBody: (context: any) => {
            const correlation = processedData.filteredCorrelations[context.datasetIndex];
            return [
              `Direction: ${correlation.direction}`,
              `Strength: ${(correlation.strength * 100).toFixed(1)}%`,
              `Significance: ${(correlation.significance * 100).toFixed(1)}%`,
              correlation.lag && `Lag: ${correlation.lag} periods`
            ].filter(Boolean);
          }
        }
      }
    },
    scales: {
      x: {
        title: {
          display: true,
          text: 'Source Metric Value'
        }
      },
      y: {
        title: {
          display: true,
          text: 'Target Metric Value'
        }
      }
    },
    onClick: (event: any, elements: any) => {
      if (elements.length > 0) {
        const correlation = processedData.filteredCorrelations[elements[0].datasetIndex];
        monitoring.logEvent('trend_correlation_clicked', {
          sourceId: correlation.sourceId,
          targetId: correlation.targetId,
          strength: correlation.strength
        });
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Correlation Scatter Plot */}
      <div className="bg-white p-4 rounded-lg shadow">
        <Scatter 
          data={chartData} 
          options={options}
          aria-label="Trend correlation scatter plot"
        />
        {processedData.filteredCorrelations.length === 0 && (
          <div className="absolute inset-0 flex items-center justify-center bg-gray-50 bg-opacity-90">
            <p className="text-gray-500">No correlation data available</p>
          </div>
        )}
      </div>

      {/* Correlation Summary */}
      <div className="grid grid-cols-3 gap-4 text-sm">
        {['high', 'medium', 'low'].map(level => (
          <div key={level} className="bg-gray-50 p-3 rounded">
            <div className={`text-sm font-medium ${
              level === 'high' ? 'text-green-600' :
              level === 'medium' ? 'text-yellow-600' :
              'text-red-600'
            }`}>
              {level.charAt(0).toUpperCase() + level.slice(1)} Significance
            </div>
            <div className="text-lg font-bold">
              {processedData.bySignificance[level] || 0}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}; 