import { DomainNode, DomainRelationship } from '../types/domain';
import { monitoring } from './monitoring';

export class DomainEvolutionTracker {
  private static instance: DomainEvolutionTracker;

  private constructor() {}

  static getInstance(): DomainEvolutionTracker {
    if (!this.instance) {
      this.instance = new DomainEvolutionTracker();
    }
    return this.instance;
  }

  async trackEvolution(
    currentDomains: DomainNode[],
    previousDomains: DomainNode[],
    currentRelationships: DomainRelationship[],
    previousRelationships: DomainRelationship[]
  ): Promise<{
    changes: Array<{
      type: 'addition' | 'removal' | 'modification';
      domainId: string;
      details: string;
      impact: 'low' | 'medium' | 'high';
    }>;
    metrics: {
      stabilityScore: number;
      evolutionRate: number;
      breakingChanges: number;
    };
  }> {
    try {
      const changes = this.detectChanges(
        currentDomains,
        previousDomains,
        currentRelationships,
        previousRelationships
      );

      const metrics = this.calculateEvolutionMetrics(changes);

      return { changes, metrics };
    } catch (error) {
      monitoring.logError(error as Error, { context: 'DomainEvolution' });
      throw error;
    }
  }

  private detectChanges(
    currentDomains: DomainNode[],
    previousDomains: DomainNode[],
    currentRelationships: DomainRelationship[],
    previousRelationships: DomainRelationship[]
  ) {
    const changes = [];

    // Detect domain additions
    const addedDomains = currentDomains.filter(
      d => !previousDomains.find(pd => pd.id === d.id)
    );
    changes.push(...addedDomains.map(d => ({
      type: 'addition' as const,
      domainId: d.id,
      details: `New domain "${d.name}" added`,
      impact: 'medium' as const
    })));

    // Detect domain removals
    const removedDomains = previousDomains.filter(
      d => !currentDomains.find(cd => cd.id === d.id)
    );
    changes.push(...removedDomains.map(d => ({
      type: 'removal' as const,
      domainId: d.id,
      details: `Domain "${d.name}" removed`,
      impact: 'high' as const
    })));

    // Detect domain modifications
    currentDomains.forEach(domain => {
      const previousDomain = previousDomains.find(pd => pd.id === domain.id);
      if (!previousDomain) return;

      if (this.hasDomainChanged(domain, previousDomain)) {
        changes.push({
          type: 'modification',
          domainId: domain.id,
          details: `Domain "${domain.name}" modified`,
          impact: this.assessChangeImpact(domain, previousDomain)
        });
      }
    });

    return changes;
  }

  private hasDomainChanged(current: DomainNode, previous: DomainNode): boolean {
    return (
      current.type !== previous.type ||
      current.attributes.complexity !== previous.attributes.complexity ||
      current.attributes.stability !== previous.attributes.stability ||
      current.attributes.importance !== previous.attributes.importance ||
      current.attributes.maturity !== previous.attributes.maturity
    );
  }

  private assessChangeImpact(
    current: DomainNode,
    previous: DomainNode
  ): 'low' | 'medium' | 'high' {
    const stabilityChange = Math.abs(
      current.attributes.stability - previous.attributes.stability
    );
    const complexityChange = Math.abs(
      current.attributes.complexity - previous.attributes.complexity
    );

    if (stabilityChange > 0.3 || complexityChange > 0.3) return 'high';
    if (stabilityChange > 0.1 || complexityChange > 0.1) return 'medium';
    return 'low';
  }

  private calculateEvolutionMetrics(changes: Array<{
    type: string;
    impact: 'low' | 'medium' | 'high';
  }>) {
    const breakingChanges = changes.filter(c => c.impact === 'high').length;
    const totalChanges = changes.length;

    return {
      stabilityScore: Math.max(0, 1 - breakingChanges / totalChanges),
      evolutionRate: totalChanges / 100, // Normalize to 0-1 range
      breakingChanges
    };
  }
}

export const domainEvolutionTracker = DomainEvolutionTracker.getInstance(); 