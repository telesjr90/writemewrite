import React from 'react';
import { DomainAnalysis } from '../../types/domain';
import { NovoCard, NovoGrid, NovoTabs, NovoTab } from 'novo-elements';
import { DomainMetricsChart } from './DomainMetricsChart';
import { DomainPatternList } from './DomainPatternList';
import { DomainRelationshipGraph } from './DomainRelationshipGraph';

interface DomainAnalysisContentProps {
  analysis: DomainAnalysis;
  view: 'grid' | 'list' | 'graph';
  filter?: string;
  sort?: string;
  group?: string;
}

export const DomainAnalysisContent = ({
  analysis,
  view,
  filter,
  sort,
  group
}: DomainAnalysisContentProps): JSX.Element => {
  const [activeTab, setActiveTab] = React.useState('overview');

  const filteredDomains = React.useMemo(() => {
    let domains = [...analysis.nodes];
    
    if (filter && filter !== 'all') {
      domains = domains.filter(d => d.type === filter);
    }

    if (sort) {
      domains.sort((a, b) => {
        switch (sort) {
          case 'name':
            return a.name.localeCompare(b.name);
          case 'stability':
            return b.attributes.stability - a.attributes.stability;
          case 'complexity':
            return a.attributes.complexity - b.attributes.complexity;
          case 'health':
            return (b.metrics?.maintainability || 0) - (a.metrics?.maintainability || 0);
          default:
            return 0;
        }
      });
    }

    if (group && group !== 'none') {
      // Group domains by the specified property
      return domains.reduce((acc, domain) => {
        const groupKey = domain[group as keyof typeof domain] || 'Other';
        if (!acc[groupKey]) acc[groupKey] = [];
        acc[groupKey].push(domain);
        return acc;
      }, {} as Record<string, typeof domains>);
    }

    return domains;
  }, [analysis.nodes, filter, sort, group]);

  return (
    <NovoCard>
      <NovoTabs value={activeTab} onChange={setActiveTab}>
        <NovoTab value="overview" label="Overview">
          <div className="grid grid-cols-2 gap-4 p-4">
            <DomainMetricsChart metrics={analysis.metrics} />
            <DomainPatternList 
              patterns={analysis.patterns}
              antiPatterns={analysis.antiPatterns}
            />
          </div>
        </NovoTab>
        
        <NovoTab value="domains" label="Domains">
          {view === 'grid' && (
            <NovoGrid
              data={filteredDomains}
              columns={[
                { field: 'name', header: 'Name' },
                { field: 'type', header: 'Type' },
                { 
                  field: 'stability',
                  header: 'Stability',
                  render: (domain) => `${(domain.attributes.stability * 100).toFixed(1)}%`
                },
                {
                  field: 'complexity',
                  header: 'Complexity',
                  render: (domain) => `${(domain.attributes.complexity * 100).toFixed(1)}%`
                }
              ]}
            />
          )}
          
          {view === 'graph' && (
            <DomainRelationshipGraph
              domains={analysis.nodes}
              relationships={analysis.relationships || []}
            />
          )}
        </NovoTab>

        <NovoTab value="metrics" label="Detailed Metrics">
          <div className="p-4">
            <DomainMetricsChart 
              metrics={analysis.metrics}
              detailed
            />
          </div>
        </NovoTab>
      </NovoTabs>
    </NovoCard>
  );
}; 