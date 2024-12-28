import { DomainNode, DomainRelationship } from '../types/domain';
import { monitoring } from './monitoring';

export class DomainRelationshipAnalyzer {
  private static instance: DomainRelationshipAnalyzer;

  private constructor() {}

  static getInstance(): DomainRelationshipAnalyzer {
    if (!this.instance) {
      this.instance = new DomainRelationshipAnalyzer();
    }
    return this.instance;
  }

  async analyzeRelationships(
    domains: DomainNode[],
    relationships: DomainRelationship[]
  ): Promise<{
    clusters: Array<{
      id: string;
      domains: string[];
      cohesion: number;
      coupling: number;
    }>;
    metrics: {
      overallCohesion: number;
      overallCoupling: number;
      relationshipDensity: number;
      averageStrength: number;
    };
    recommendations: string[];
  }> {
    try {
      const clusters = this.identifyClusters(domains, relationships);
      const metrics = this.calculateMetrics(relationships, domains.length);
      const recommendations = this.generateRecommendations(clusters, metrics);

      return { clusters, metrics, recommendations };
    } catch (error) {
      monitoring.logError(error as Error, { context: 'DomainRelationshipAnalysis' });
      throw error;
    }
  }

  private identifyClusters(
    domains: DomainNode[],
    relationships: DomainRelationship[]
  ) {
    const clusters: Array<{
      id: string;
      domains: string[];
      cohesion: number;
      coupling: number;
    }> = [];

    const visited = new Set<string>();

    domains.forEach(domain => {
      if (visited.has(domain.id)) return;

      const cluster = this.expandCluster(domain.id, domains, relationships, visited);
      if (cluster.domains.length > 1) {
        clusters.push(cluster);
      }
    });

    return clusters;
  }

  private expandCluster(
    startDomainId: string,
    domains: DomainNode[],
    relationships: DomainRelationship[],
    visited: Set<string>
  ) {
    const clusterDomains: string[] = [startDomainId];
    const queue: string[] = [startDomainId];
    visited.add(startDomainId);

    while (queue.length > 0) {
      const currentId = queue.shift()!;
      const relatedDomains = relationships
        .filter(r => 
          (r.sourceId === currentId || r.targetId === currentId) &&
          r.strength >= 0.7 // Strong relationship threshold
        )
        .map(r => r.sourceId === currentId ? r.targetId : r.sourceId);

      relatedDomains.forEach(domainId => {
        if (!visited.has(domainId)) {
          visited.add(domainId);
          queue.push(domainId);
          clusterDomains.push(domainId);
        }
      });
    }

    const { cohesion, coupling } = this.calculateClusterMetrics(
      clusterDomains,
      relationships
    );

    return {
      id: `cluster-${startDomainId}`,
      domains: clusterDomains,
      cohesion,
      coupling
    };
  }

  private calculateClusterMetrics(
    clusterDomains: string[],
    relationships: DomainRelationship[]
  ) {
    const internalRelationships = relationships.filter(r =>
      clusterDomains.includes(r.sourceId) && clusterDomains.includes(r.targetId)
    );

    const externalRelationships = relationships.filter(r =>
      (clusterDomains.includes(r.sourceId) && !clusterDomains.includes(r.targetId)) ||
      (!clusterDomains.includes(r.sourceId) && clusterDomains.includes(r.targetId))
    );

    const maxPossibleRelationships = (clusterDomains.length * (clusterDomains.length - 1)) / 2;
    const cohesion = internalRelationships.length / Math.max(1, maxPossibleRelationships);
    const coupling = externalRelationships.length / Math.max(1, relationships.length);

    return { cohesion, coupling };
  }

  private calculateMetrics(relationships: DomainRelationship[], totalDomains: number) {
    const maxPossibleRelationships = (totalDomains * (totalDomains - 1)) / 2;
    const relationshipDensity = relationships.length / maxPossibleRelationships;
    const averageStrength = relationships.reduce((sum, r) => sum + r.strength, 0) / 
                           relationships.length;

    return {
      overallCohesion: relationshipDensity,
      overallCoupling: 1 - relationshipDensity,
      relationshipDensity,
      averageStrength
    };
  }

  private generateRecommendations(
    clusters: Array<{ domains: string[]; cohesion: number; coupling: number }>,
    metrics: { overallCohesion: number; overallCoupling: number }
  ) {
    const recommendations: string[] = [];

    if (metrics.overallCoupling > 0.7) {
      recommendations.push('Consider reducing coupling between domains');
    }

    if (metrics.overallCohesion < 0.3) {
      recommendations.push('Consider strengthening relationships within domains');
    }

    clusters.forEach(cluster => {
      if (cluster.coupling > 0.7) {
        recommendations.push(
          `Consider refactoring cluster with domains [${cluster.domains.join(', ')}] to reduce coupling`
        );
      }
    });

    return recommendations;
  }
}

export const domainRelationshipAnalyzer = DomainRelationshipAnalyzer.getInstance(); 