import React, { useState, useEffect } from 'react';
import { DomainMap } from '../components/visualization/DomainMap';
import { DomainRelationships } from '../components/visualization/DomainRelationships';
import { PatternList } from '../components/analysis/PatternList';
import { BiasPatternList } from '../components/analysis/BiasPatternList';
import { ProcessGraph } from '../components/analysis/ProcessGraph';
import { BeliefGraph } from '../components/analysis/BeliefGraph';
import { MetricsDisplay } from '../components/analysis/MetricsDisplay';
import { CognitiveMetrics } from '../components/analysis/CognitiveMetrics';
import { analyzeDomainPatterns } from '../services/domainPatternDetection';
import { DomainNode, DomainPattern, BiasPattern, ProcessNode, ProcessEdge, BeliefNode, BeliefEdge } from '../types/domain';

interface DomainAnalysisContainerProps {
  initialData?: {
    domains: DomainNode[];
    processes: ProcessNode[];
    processEdges: ProcessEdge[];
    beliefs: BeliefNode[];
    beliefEdges: BeliefEdge[];
  };
  className?: string;
}

export const DomainAnalysisContainer = ({
  initialData,
  className = ''
}: DomainAnalysisContainerProps): JSX.Element => {
  const [domains, setDomains] = useState<DomainNode[]>(initialData?.domains || []);
  const [selectedDomainId, setSelectedDomainId] = useState<string | null>(null);
  const [patterns, setPatterns] = useState<DomainPattern[]>([]);
  const [selectedPatternId, setSelectedPatternId] = useState<string | null>(null);
  const [processes, setProcesses] = useState<ProcessNode[]>(initialData?.processes || []);
  const [processEdges, setProcessEdges] = useState<ProcessEdge[]>(initialData?.processEdges || []);
  const [beliefs, setBeliefs] = useState<BeliefNode[]>(initialData?.beliefs || []);
  const [beliefEdges, setBeliefEdges] = useState<BeliefEdge[]>(initialData?.beliefEdges || []);

  useEffect(() => {
    if (domains.length > 0) {
      const detectedPatterns = analyzeDomainPatterns(domains);
      setPatterns(detectedPatterns);
    }
  }, [domains]);

  const handleDomainSelect = (domainId: string) => {
    setSelectedDomainId(domainId);
    // Clear pattern selection when domain is selected
    setSelectedPatternId(null);
  };

  const handlePatternSelect = (patternId: string) => {
    setSelectedPatternId(patternId);
    // Find affected domains and highlight them
    const pattern = patterns.find(p => p.id === patternId);
    if (pattern && pattern.affected_domains.length > 0) {
      setSelectedDomainId(pattern.affected_domains[0]);
    }
  };

  return (
    <div className={`space-y-6 ${className}`}>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <DomainMap
          domains={domains}
          selectedDomainId={selectedDomainId}
          onDomainSelect={handleDomainSelect}
        />
        <DomainRelationships
          domains={domains}
          selectedDomainId={selectedDomainId}
          onDomainSelect={handleDomainSelect}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <PatternList
          patterns={patterns}
          selectedPatternId={selectedPatternId}
          onPatternSelect={handlePatternSelect}
        />
        <BiasPatternList
          patterns={patterns.filter(p => p.type === 'cognitive_bias')}
          selectedPatternId={selectedPatternId}
          onPatternSelect={handlePatternSelect}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ProcessGraph
          nodes={processes}
          edges={processEdges}
          selectedNodeId={selectedDomainId}
          onNodeSelect={handleDomainSelect}
        />
        <BeliefGraph
          nodes={beliefs}
          edges={beliefEdges}
          selectedNodeId={selectedDomainId}
          onNodeSelect={handleDomainSelect}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <MetricsDisplay
          domainMetrics={domains.find(d => d.id === selectedDomainId)?.metrics || {
            stability: 0,
            cohesion: 0,
            coupling: 0,
            complexity: 0,
            coverage: 0
          }}
          cognitiveMetrics={{
            clarity: 0.8,
            consistency: 0.7,
            adaptability: 0.75,
            rationality: 0.85,
            awareness: 0.7
          }}
        />
        <CognitiveMetrics
          metrics={{
            clarity: 0.8,
            consistency: 0.7,
            adaptability: 0.75,
            rationality: 0.85,
            awareness: 0.7
          }}
        />
      </div>
    </div>
  );
}; 