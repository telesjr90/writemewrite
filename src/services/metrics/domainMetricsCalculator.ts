import { DomainNode, DomainRelationship, DomainMetrics } from '../../types/domain';
import { monitoring } from '../../services/monitoring';

export class DomainMetricsCalculator {
  private static instance: DomainMetricsCalculator;

  private constructor() {}

  static getInstance(): DomainMetricsCalculator {
    if (!this.instance) {
      this.instance = new DomainMetricsCalculator();
    }
    return this.instance;
  }

  calculateMetrics(domain: DomainNode, allDomains: DomainNode[], relationships: DomainRelationship[]): DomainMetrics {
    try {
      const stability = this.calculateStabilityMetrics(domain, relationships);
      const coupling = this.calculateCouplingMetrics(domain, relationships);
      const cohesion = this.calculateCohesionMetrics(domain);
      const complexity = this.calculateComplexityMetrics(domain);
      const quality = this.calculateQualityMetrics(domain, stability, coupling, cohesion, complexity);
      const evolution = this.calculateEvolutionMetrics(domain);

      monitoring.logEvent('metrics_calculation_complete', {
        domainId: domain.id,
        metrics: {
          stability: stability.overall,
          coupling: coupling.overall,
          cohesion: cohesion.overall,
          complexity: complexity.maintainability
        }
      });

      return {
        stability,
        coupling,
        cohesion,
        complexity,
        quality,
        evolution
      };
    } catch (error) {
      monitoring.logEvent('metrics_calculation_error', {
        domainId: domain.id,
        error: error instanceof Error ? error.message : 'Unknown error'
      });
      throw error;
    }
  }

  private calculateStabilityMetrics(domain: DomainNode, relationships: DomainRelationship[]) {
    // Calculate stability metrics using various factors
    const componentStability = domain.attributes.stability || 0;
    const relationshipStability = this.calculateRelationshipStability(domain.id, relationships);
    const overallStability = (componentStability + relationshipStability) / 2;

    return {
      overall: overallStability,
      trend: 0, // Would need historical data
      components: {
        internal: componentStability,
        relationships: relationshipStability
      }
    };
  }

  private calculateCouplingMetrics(domain: DomainNode, relationships: DomainRelationship[]) {
    const afferentCoupling = relationships.filter(r => r.targetId === domain.id).length;
    const efferentCoupling = relationships.filter(r => r.sourceId === domain.id).length;
    const totalCoupling = afferentCoupling + efferentCoupling;
    const instability = totalCoupling > 0 ? efferentCoupling / totalCoupling : 0;
    const abstractness = domain.attributes.abstractness || 0;
    const distance = Math.abs(abstractness + instability - 1);

    return {
      afferent: afferentCoupling,
      efferent: efferentCoupling,
      instability,
      abstractness,
      distance
    };
  }

  private calculateCohesionMetrics(domain: DomainNode): DomainMetrics['cohesion'] {
    const conceptualCohesion = this.calculateConceptualCohesion(domain);
    const structuralCohesion = this.calculateStructuralCohesion(domain);
    const semanticCohesion = this.calculateSemanticCohesion(domain);
    const overallCohesion = (conceptualCohesion + structuralCohesion + semanticCohesion) / 3;

    return {
      conceptual: conceptualCohesion,
      structural: structuralCohesion,
      semantic: semanticCohesion,
      overall: overallCohesion
    };
  }

  private calculateComplexityMetrics(domain: DomainNode): DomainMetrics['complexity'] {
    const cyclomaticComplexity = this.calculateCyclomaticComplexity(domain);
    const cognitiveComplexity = this.calculateCognitiveComplexity(domain);
    const halsteadComplexity = this.calculateHalsteadComplexity(domain);
    const maintainabilityIndex = this.calculateMaintainabilityIndex(
      cyclomaticComplexity,
      halsteadComplexity,
      domain
    );

    return {
      cyclomatic: cyclomaticComplexity,
      cognitive: cognitiveComplexity,
      halstead: halsteadComplexity,
      maintainability: maintainabilityIndex
    };
  }

  private calculateQualityMetrics(
    domain: DomainNode,
    stability: DomainMetrics['stability'],
    coupling: DomainMetrics['coupling'],
    cohesion: DomainMetrics['cohesion'],
    complexity: DomainMetrics['complexity']
  ): DomainMetrics['quality'] {
    const reliability = (stability.overall + cohesion.overall) / 2;
    const maintainability = (complexity.maintainability + coupling.distance) / 2;
    const testability = this.calculateTestability(domain, complexity);
    const reusability = this.calculateReusability(coupling, cohesion);

    return {
      reliability,
      maintainability,
      testability,
      reusability
    };
  }

  private calculateEvolutionMetrics(domain: DomainNode): DomainMetrics['evolution'] {
    const now = new Date();
    const createdAt = new Date(domain.metadata?.createdAt || now);
    const lastModified = new Date(domain.metadata?.updatedAt || now);
    const ageInDays = Math.floor((now.getTime() - createdAt.getTime()) / (1000 * 60 * 60 * 24));
    
    return {
      changeFrequency: this.calculateChangeFrequency(domain),
      growthRate: this.calculateGrowthRate(domain),
      ageInDays,
      lastModified: lastModified.toISOString()
    };
  }

  private calculateRelationshipStability(domainId: string, relationships: DomainRelationship[]): number {
    const domainRelationships = relationships.filter(
      r => r.sourceId === domainId || r.targetId === domainId
    );

    if (domainRelationships.length === 0) return 1;

    const stabilityScores = domainRelationships.map(r => r.strength);
    return stabilityScores.reduce((sum, score) => sum + score, 0) / stabilityScores.length;
  }

  private calculateConceptualCohesion(domain: DomainNode): number {
    return domain.metrics?.cohesion || 0.5;
  }

  private calculateStructuralCohesion(domain: DomainNode): number {
    return domain.attributes.cohesion || 0.5;
  }

  private calculateSemanticCohesion(domain: DomainNode): number {
    return domain.attributes.semanticCohesion || 0.5;
  }

  private calculateCyclomaticComplexity(domain: DomainNode): number {
    return domain.attributes.complexity || 1;
  }

  private calculateCognitiveComplexity(domain: DomainNode): number {
    return domain.attributes.cognitiveComplexity || 1;
  }

  private calculateHalsteadComplexity(domain: DomainNode): number {
    return domain.attributes.halsteadComplexity || 1;
  }

  private calculateMaintainabilityIndex(
    cyclomaticComplexity: number,
    halsteadComplexity: number,
    domain: DomainNode
  ): number {
    const loc = domain.attributes.linesOfCode || 100;
    const maintainabilityIndex = Math.max(
      0,
      171 - 5.2 * Math.log(halsteadComplexity) - 0.23 * cyclomaticComplexity - 16.2 * Math.log(loc)
    ) / 171;
    return maintainabilityIndex;
  }

  private calculateTestability(domain: DomainNode, complexity: DomainMetrics['complexity']): number {
    const testCoverage = domain.attributes.testCoverage || 0;
    return (testCoverage + (1 - complexity.cognitive / 10)) / 2;
  }

  private calculateReusability(
    coupling: DomainMetrics['coupling'],
    cohesion: DomainMetrics['cohesion']
  ): number {
    return (cohesion.overall + (1 - coupling.instability)) / 2;
  }

  private calculateChangeFrequency(domain: DomainNode): number {
    return domain.attributes.changeFrequency || 0;
  }

  private calculateGrowthRate(domain: DomainNode): number {
    return domain.attributes.growthRate || 0;
  }
}

export const domainMetricsCalculator = DomainMetricsCalculator.getInstance(); 