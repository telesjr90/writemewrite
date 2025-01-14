import React, { useState, useCallback } from 'react';
import { BeliefSystem, BeliefNode } from '../../types/belief';
import { useBeliefSystem } from '../../contexts/AnalysisContext';
import { BeliefGraph } from './BeliefGraph';
import { BeliefMetrics } from './BeliefMetrics';
import { BeliefPatternList } from './BeliefPatternList';
import { ErrorBoundary } from '../common/ErrorBoundary';
import { LoadingSpinner } from '../common/LoadingSpinner';
import { monitoring } from '../../services/monitoring';

interface BeliefSystemAnalysisProps {
  onAnalysisComplete?: (results: BeliefSystem) => void;
  className?: string;
}

export const BeliefSystemAnalysis: React.FC<BeliefSystemAnalysisProps> = ({
  onAnalysisComplete,
  className = ''
}) => {
  const { beliefSystem, loading, error } = useBeliefSystem();
  const [selectedNode, setSelectedNode] = useState<BeliefNode | null>(null);

  const handleNodeSelect = useCallback((node: BeliefNode) => {
    setSelectedNode(node);
    monitoring.logEvent('belief_node_selected', { nodeId: node.id });
  }, []);

  if (loading) {
    return <LoadingSpinner />;
  }

  if (error) {
    return <div className="text-red-500">Error: {error.message}</div>;
  }

  return (
    <ErrorBoundary>
      <div className={`belief-system-analysis ${className}`}>
        <div className="grid grid-cols-3 gap-4">
          <div className="col-span-2">
            <BeliefGraph 
              system={beliefSystem}
              selectedNode={selectedNode}
              onNodeSelect={handleNodeSelect}
            />
          </div>
          <div className="col-span-1">
            <BeliefMetrics system={beliefSystem} />
            <BeliefPatternList 
              patterns={beliefSystem?.patterns || []}
              selectedNode={selectedNode}
            />
          </div>
        </div>
      </div>
    </ErrorBoundary>
  );
}; 