import React from 'react';
import { motion } from 'framer-motion';

export interface ProgressMetric {
  label: string;
  value: number;
  target?: number;
  unit?: string;
  trend?: 'up' | 'down' | 'neutral';
  color?: string;
  icon?: React.ReactNode;
  description?: string;
}

export interface ProgressGroup {
  title: string;
  description?: string;
  metrics: ProgressMetric[];
}

export interface ProgressIndicatorsProps {
  groups: ProgressGroup[];
  className?: string;
}

export const ProgressIndicators: React.FC<ProgressIndicatorsProps> = ({
  groups,
  className = '',
}) => {
  const defaultColors = [
    'bg-blue-500',
    'bg-green-500',
    'bg-purple-500',
    'bg-yellow-500',
    'bg-red-500',
    'bg-indigo-500',
  ];

  const trendColors = {
    up: 'text-green-500',
    down: 'text-red-500',
    neutral: 'text-gray-500',
  };

  const renderTrendIcon = (trend?: 'up' | 'down' | 'neutral') => {
    if (!trend) return null;

    return (
      <span className={`ml-2 ${trendColors[trend]}`}>
        {trend === 'up' && '↑'}
        {trend === 'down' && '↓'}
        {trend === 'neutral' && '→'}
      </span>
    );
  };

  return (
    <div className={`space-y-8 ${className}`} data-testid="progress-indicators">
      {groups.map((group, groupIndex) => (
        <div key={groupIndex} className="bg-white rounded-lg shadow-sm p-6">
          <h3 className="text-xl font-semibold mb-2">{group.title}</h3>
          {group.description && (
            <p className="text-gray-600 mb-6">{group.description}</p>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {group.metrics.map((metric, metricIndex) => (
              <motion.div
                key={metricIndex}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: metricIndex * 0.1 }}
                className="bg-gray-50 rounded-lg p-4"
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    {metric.icon}
                    <span className="text-sm text-gray-600">{metric.label}</span>
                  </div>
                  {metric.trend && (
                    <div className={`text-sm font-medium ${trendColors[metric.trend]}`}>
                      {renderTrendIcon(metric.trend)}
                    </div>
                  )}
                </div>

                <div className="flex items-baseline gap-2 mb-4">
                  <span className="text-3xl font-bold">
                    {metric.value}
                    {metric.unit && (
                      <span className="text-lg ml-1">{metric.unit}</span>
                    )}
                  </span>
                  {metric.target && (
                    <span className="text-sm text-gray-500">
                      / {metric.target}
                      {metric.unit}
                    </span>
                  )}
                </div>

                {metric.target && (
                  <div className="relative pt-1">
                    <div className="flex mb-2 items-center justify-between">
                      <div>
                        <span className="text-xs font-semibold inline-block text-gray-600">
                          Progress
                        </span>
                      </div>
                      <div className="text-right">
                        <span className="text-xs font-semibold inline-block text-gray-600">
                          {((metric.value / metric.target) * 100).toFixed(0)}%
                        </span>
                      </div>
                    </div>
                    <div className="overflow-hidden h-2 text-xs flex rounded bg-gray-200">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${(metric.value / metric.target) * 100}%` }}
                        transition={{ duration: 0.5, delay: metricIndex * 0.1 }}
                        className={`shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center ${
                          metric.color || defaultColors[metricIndex % defaultColors.length]
                        }`}
                      />
                    </div>
                  </div>
                )}

                {metric.description && (
                  <p className="mt-2 text-sm text-gray-500">{metric.description}</p>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}; 