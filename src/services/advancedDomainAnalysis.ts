import { DomainNode, DomainRelationship, DomainPattern, DomainAntiPattern } from '../types/domain';
import { monitoring } from './monitoring';

export class AdvancedDomainAnalyzer {
  private static instance: AdvancedDomainAnalyzer;

  private constructor() {}

  static getInstance(): AdvancedDomainAnalyzer {
    if (!this.instance) {
      this.instance = new AdvancedDomainAnalyzer();
    }
    return this.instance;
  }

  async analyzePatternEvolution(
    domains: DomainNode[],
    relationships: DomainRelationship[],
    patterns: DomainPattern[]
  ): Promise<{
    trends: Array<{ patternId: string; trend: 'increasing' | 'decreasing' | 'stable' }>;
    recommendations: string[];
  }> {
    try {
      const trends = patterns.map(pattern => ({
        patternId: pattern.id,
        trend: this.calculatePatternTrend(pattern, domains, relationships)
      }));

      const recommendations = this.generateRecommendations(patterns, trends);

      return { trends, recommendations };
    } catch (error) {
      monitoring.logError(error as Error, { context: 'AdvancedDomainAnalysis' });
      throw error;
    }
  }

  async detectAntiPatterns(
    domains: DomainNode[],
    relationships: DomainRelationship[]
  ): Promise<DomainAntiPattern[]> {
    const antiPatterns: DomainAntiPattern[] = [];

    // Detect Cyclic Dependencies
    const cyclicDeps = this.findCyclicDependencies(domains, relationships);
    if (cyclicDeps.length > 0) {
      antiPatterns.push({
        type: 'cyclic-dependency',
        severity: 'high',
        affectedNodes: cyclicDeps,
        description: 'Circular dependencies between domains',
        remediation: 'Consider introducing an abstraction layer or reorganizing dependencies'
      });
    }

    // Detect God Domains
    const godDomains = this.findGodDomains(domains, relationships);
    godDomains.forEach(domain => {
      antiPatterns.push({
        type: 'god-domain',
        severity: 'high',
        affectedNodes: [domain.id],
        description: 'Domain with too many responsibilities and connections',
        remediation: 'Split the domain into smaller, more focused domains'
      });
    });

    // Detect Feature Envy
    const featureEnvyCases = this.findFeatureEnvy(domains, relationships);
    featureEnvyCases.forEach(({ source, target }) => {
      antiPatterns.push({
        type: 'feature-envy',
        severity: 'medium',
        affectedNodes: [source.id, target.id],
        description: 'Domain too coupled with another domain\'s features',
        remediation: 'Move relevant features to the appropriate domain'
      });
    });

    return antiPatterns;
  }

  private calculatePatternTrend(
    pattern: DomainPattern,
    domains: DomainNode[],
    relationships: DomainRelationship[]
  ): 'increasing' | 'decreasing' | 'stable' {
    // Calculate current pattern strength
    const currentStrength = pattern.confidence;

    // Calculate historical strength (simulated for now)
    const historicalStrength = pattern.affectedNodes.reduce((sum, nodeId) => {
      const domain = domains.find(d => d.id === nodeId);
      return sum + (domain?.attributes.stability || 0);
    }, 0) / pattern.affectedNodes.length;

    // Calculate trend based on strength comparison
    const THRESHOLD = 0.1;
    const difference = currentStrength - historicalStrength;

    if (Math.abs(difference) < THRESHOLD) {
      return 'stable';
    }
    return difference > 0 ? 'increasing' : 'decreasing';
  }

  private generateRecommendations(
    patterns: DomainPattern[],
    trends: Array<{ patternId: string; trend: string }>
  ): string[] {
    const recommendations: string[] = [];

    patterns.forEach(pattern => {
      const trend = trends.find(t => t.patternId === pattern.id);
      if (!trend) return;

      switch (pattern.type) {
        case 'architectural':
          if (trend.trend === 'decreasing') {
            recommendations.push(
              `Consider reinforcing the ${pattern.name} pattern as it shows signs of degradation`
            );
          }
          break;
        case 'structural':
          if (trend.trend === 'increasing') {
            recommendations.push(
              `The ${pattern.name} pattern is becoming more prominent. Consider documenting and formalizing it`
            );
          }
          break;
        case 'behavioral':
          if (trend.trend === 'stable') {
            recommendations.push(
              `The ${pattern.name} pattern is stable. Consider optimizing its implementation`
            );
          }
          break;
      }
    });

    return recommendations;
  }

  private findCyclicDependencies(
    domains: DomainNode[],
    relationships: DomainRelationship[]
  ): string[] {
    const visited = new Set<string>();
    const recursionStack = new Set<string>();
    const cycles: string[] = [];

    const dfs = (domainId: string, path: string[] = []) => {
      visited.add(domainId);
      recursionStack.add(domainId);
      path.push(domainId);

      const outgoingRelations = relationships.filter(r => r.sourceId === domainId);
      for (const rel of outgoingRelations) {
        if (!visited.has(rel.targetId)) {
          dfs(rel.targetId, [...path]);
        } else if (recursionStack.has(rel.targetId)) {
          cycles.push(...path.slice(path.indexOf(rel.targetId)));
        }
      }

      recursionStack.delete(domainId);
    };

    domains.forEach(domain => {
      if (!visited.has(domain.id)) {
        dfs(domain.id);
      }
    });

    return [...new Set(cycles)];
  }

  private findGodDomains(
    domains: DomainNode[],
    relationships: DomainRelationship[]
  ): DomainNode[] {
    const COMPLEXITY_THRESHOLD = 0.8;
    const RELATIONSHIP_THRESHOLD = 10;

    return domains.filter(domain => {
      const domainRels = relationships.filter(r => 
        r.sourceId === domain.id || r.targetId === domain.id
      );
      return domain.attributes.complexity > COMPLEXITY_THRESHOLD && 
             domainRels.length > RELATIONSHIP_THRESHOLD;
    });
  }

  private findFeatureEnvy(
    domains: DomainNode[],
    relationships: DomainRelationship[]
  ): Array<{ source: DomainNode; target: DomainNode }> {
    const COUPLING_THRESHOLD = 0.7;
    const cases: Array<{ source: DomainNode; target: DomainNode }> = [];

    domains.forEach(source => {
      domains.forEach(target => {
        if (source.id === target.id) return;

        const coupling = relationships.filter(r =>
          (r.sourceId === source.id && r.targetId === target.id) ||
          (r.sourceId === target.id && r.targetId === source.id)
        ).length;

        if (coupling / relationships.length > COUPLING_THRESHOLD) {
          cases.push({ source, target });
        }
      });
    });

    return cases;
  }
}

export const advancedDomainAnalyzer = AdvancedDomainAnalyzer.getInstance(); 