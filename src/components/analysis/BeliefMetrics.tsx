import React from 'react';
import { BeliefSystem, BeliefMetrics as Metrics } from '../../types/belief';
import { NovoCard, NovoProgress } from 'novo-elements';

interface BeliefMetricsProps {
  system: BeliefSystem;
}

export const BeliefMetrics: React.FC<BeliefMetricsProps> = ({ system }) => {
  const { metrics } = system;

  const formatMetric = (value: number): string => {
    return `${(value * 100).toFixed(1)}%`;
  };

  return (
    <NovoCard className="belief-metrics p-4">
      <h3 className="text-lg font-semibold mb-4">System Metrics</h3>
      <div className="space-y-4">
        <div className="metric-item">
          <div className="flex justify-between mb-1">
            <span>Coherence</span>
            <span>{formatMetric(metrics.coherence)}</span>
          </div>
          <NovoProgress value={metrics.coherence * 100} />
        </div>
        <div className="metric-item">
          <div className="flex justify-between mb-1">
            <span>Stability</span>
            <span>{formatMetric(metrics.stability)}</span>
          </div>
          <NovoProgress value={metrics.stability * 100} />
        </div>
        <div className="metric-item">
          <div className="flex justify-between mb-1">
            <span>Impact</span>
            <span>{formatMetric(metrics.impact)}</span>
          </div>
          <NovoProgress value={metrics.impact * 100} />
        </div>
        <div className="metric-item">
          <div className="flex justify-between mb-1">
            <span>Evidence</span>
            <span>{formatMetric(metrics.evidence)}</span>
          </div>
          <NovoProgress value={metrics.evidence * 100} />
        </div>
        <div className="metric-item">
          <div className="flex justify-between mb-1">
            <span>Confidence</span>
            <span>{formatMetric(metrics.confidence)}</span>
          </div>
          <NovoProgress value={metrics.confidence * 100} />
        </div>
      </div>
    </NovoCard>
  );
}; 