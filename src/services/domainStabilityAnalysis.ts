import { DomainNode, DomainRelationship } from '../types/domain';
import { monitoring } from './monitoring';

export class DomainStabilityAnalyzer {
  private static instance: DomainStabilityAnalyzer;

  private constructor() {}

  static getInstance(): DomainStabilityAnalyzer {
    if (!this.instance) {
      this.instance = new DomainStabilityAnalyzer();
    }
    return this.instance;
  }

  async analyzeStability(
    domains: DomainNode[],
    relationships: DomainRelationship[]
  ): Promise<{
    domainScores: Array<{
      domainId: string;
      stability: number;
      volatility: number;
      dependencyRisk: number;
    }>;
    systemMetrics: {
      overallStability: number;
      criticalDomains: string[];
      riskScore: number;
    };
    recommendations: string[];
  }> {
    try {
      const domainScores = this.calculateDomainScores(domains, relationships);
      const systemMetrics = this.calculateSystemMetrics(domainScores, domains);
      const recommendations = this.generateRecommendations(domainScores, systemMetrics);

      return { domainScores, systemMetrics, recommendations };
    } catch (error) {
      monitoring.logError(error as Error, { context: 'DomainStabilityAnalysis' });
      throw error;
    }
  }

  private calculateDomainScores(domains: DomainNode[], relationships: DomainRelationship[]) {
    return domains.map(domain => {
      const incomingDeps = relationships.filter(r => r.targetId === domain.id);
      const outgoingDeps = relationships.filter(r => r.sourceId === domain.id);

      const stability = this.calculateStabilityScore(domain, incomingDeps, outgoingDeps);
      const volatility = this.calculateVolatilityScore(domain);
      const dependencyRisk = this.calculateDependencyRisk(incomingDeps, outgoingDeps);

      return {
        domainId: domain.id,
        stability,
        volatility,
        dependencyRisk
      };
    });
  }

  private calculateStabilityScore(
    domain: DomainNode,
    incomingDeps: DomainRelationship[],
    outgoingDeps: DomainRelationship[]
  ): number {
    const baseStability = domain.attributes.stability;
    const dependencyRatio = outgoingDeps.length / Math.max(1, incomingDeps.length);
    const dependencyStrength = [...incomingDeps, ...outgoingDeps].reduce(
      (sum, dep) => sum + dep.strength,
      0
    ) / Math.max(1, incomingDeps.length + outgoingDeps.length);

    return (baseStability * 0.4 + (1 - dependencyRatio) * 0.3 + dependencyStrength * 0.3);
  }

  private calculateVolatilityScore(domain: DomainNode): number {
    return 1 - domain.attributes.maturity;
  }

  private calculateDependencyRisk(
    incomingDeps: DomainRelationship[],
    outgoingDeps: DomainRelationship[]
  ): number {
    const totalDeps = incomingDeps.length + outgoingDeps.length;
    const avgStrength = [...incomingDeps, ...outgoingDeps].reduce(
      (sum, dep) => sum + dep.strength,
      0
    ) / Math.max(1, totalDeps);

    return (totalDeps * avgStrength) / 20; // Normalize to 0-1 range
  }

  private calculateSystemMetrics(
    domainScores: Array<{
      domainId: string;
      stability: number;
      volatility: number;
      dependencyRisk: number;
    }>,
    domains: DomainNode[]
  ) {
    const overallStability = domainScores.reduce(
      (sum, score) => sum + score.stability,
      0
    ) / domains.length;

    const criticalDomains = domainScores
      .filter(score => score.stability < 0.5 || score.dependencyRisk > 0.7)
      .map(score => score.domainId);

    const riskScore = domainScores.reduce(
      (sum, score) => sum + score.dependencyRisk * score.volatility,
      0
    ) / domains.length;

    return { overallStability, criticalDomains, riskScore };
  }

  private generateRecommendations(
    domainScores: Array<{
      domainId: string;
      stability: number;
      volatility: number;
      dependencyRisk: number;
    }>,
    systemMetrics: {
      overallStability: number;
      criticalDomains: string[];
      riskScore: number;
    }
  ): string[] {
    const recommendations: string[] = [];

    if (systemMetrics.overallStability < 0.6) {
      recommendations.push('System stability is below target. Consider reducing dependencies between domains.');
    }

    if (systemMetrics.riskScore > 0.7) {
      recommendations.push('High system risk detected. Review critical domains and their dependencies.');
    }

    domainScores.forEach(score => {
      if (score.stability < 0.5) {
        recommendations.push(`Domain ${score.domainId} has low stability. Consider refactoring.`);
      }
      if (score.dependencyRisk > 0.7) {
        recommendations.push(`Domain ${score.domainId} has high dependency risk. Review dependencies.`);
      }
    });

    return recommendations;
  }
}

export const domainStabilityAnalyzer = DomainStabilityAnalyzer.getInstance(); 