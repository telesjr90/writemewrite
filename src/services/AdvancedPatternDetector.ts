import { DomainNode, DomainPattern, RelationType } from '../types/domain';

export class AdvancedPatternDetector {
  // Additional Design Patterns
  detectAdvancedPatterns(nodes: DomainNode[]): DomainPattern[] {
    return [
      ...this.detectCreationalPatterns(nodes),
      ...this.detectStructuralPatterns(nodes),
      ...this.detectConcurrencyPatterns(nodes)
    ];
  }

  private detectCreationalPatterns(nodes: DomainNode[]): DomainPattern[] {
    const patterns: DomainPattern[] = [];

    // Builder Pattern
    if (this.hasBuilderPattern(nodes)) {
      patterns.push({
        id: 'builder',
        name: 'Builder Pattern',
        type: 'creational',
        confidence: this.calculateBuilderConfidence(nodes),
        affectedNodes: this.findBuilderNodes(nodes),
        description: 'Complex object construction is separated from its representation',
        recommendations: [
          'Consider using director class for common building sequences',
          'Implement fluent interface for better readability',
          'Validate object state before final build'
        ]
      });
    }

    // Factory Method Pattern
    if (this.hasFactoryMethodPattern(nodes)) {
      patterns.push({
        id: 'factory_method',
        name: 'Factory Method Pattern',
        type: 'creational',
        confidence: this.calculateFactoryMethodConfidence(nodes),
        affectedNodes: this.findFactoryMethodNodes(nodes),
        description: 'Object creation is delegated to subclasses',
        recommendations: [
          'Consider using parameterized factory methods',
          'Implement caching for frequently created objects',
          'Monitor factory method usage patterns'
        ]
      });
    }

    return patterns;
  }

  private detectConcurrencyPatterns(nodes: DomainNode[]): DomainPattern[] {
    const patterns: DomainPattern[] = [];

    // Active Object Pattern
    if (this.hasActiveObjectPattern(nodes)) {
      patterns.push({
        id: 'active_object',
        name: 'Active Object Pattern',
        type: 'concurrency',
        confidence: this.calculateActiveObjectConfidence(nodes),
        affectedNodes: this.findActiveObjectNodes(nodes),
        description: 'Method execution is decoupled from method invocation',
        recommendations: [
          'Implement request queuing mechanism',
          'Consider thread pool configuration',
          'Monitor execution time distribution'
        ]
      });
    }

    return patterns;
  }

  // Enhanced Detection Algorithms
  private hasBuilderPattern(nodes: DomainNode[]): boolean {
    return nodes.some(node => {
      const isBuilder = node.name.toLowerCase().includes('builder');
      const hasStepMethods = node.relationships.some(rel => 
        rel.metadata?.methodType === 'build_step'
      );
      const hasBuildMethod = node.relationships.some(rel =>
        rel.metadata?.methodType === 'build'
      );

      return isBuilder && hasStepMethods && hasBuildMethod;
    });
  }

  private hasFactoryMethodPattern(nodes: DomainNode[]): boolean {
    return nodes.some(node => {
      const isFactory = node.name.toLowerCase().includes('factory');
      const hasCreateMethod = node.relationships.some(rel =>
        rel.metadata?.methodType === 'create'
      );
      const hasProductHierarchy = this.hasProductHierarchy(nodes, node);

      return isFactory && hasCreateMethod && hasProductHierarchy;
    });
  }

  private hasActiveObjectPattern(nodes: DomainNode[]): boolean {
    return nodes.some(node => {
      const hasAsyncMethods = node.relationships.some(rel =>
        rel.metadata?.async === true
      );
      const hasScheduler = this.findRelatedNode(nodes, node.id, 'scheduler');
      const hasResultHandling = node.relationships.some(rel =>
        rel.metadata?.resultHandling === true
      );

      return hasAsyncMethods && hasScheduler && hasResultHandling;
    });
  }

  // Advanced Confidence Scoring
  private calculatePatternConfidence(
    node: DomainNode,
    patternCriteria: PatternCriteria
  ): number {
    let score = 0;
    let totalCriteria = 0;

    // Structural match score
    const structuralScore = this.calculateStructuralMatchScore(node, patternCriteria);
    score += structuralScore.score;
    totalCriteria += structuralScore.total;

    // Behavioral match score
    const behavioralScore = this.calculateBehavioralMatchScore(node, patternCriteria);
    score += behavioralScore.score;
    totalCriteria += behavioralScore.total;

    // Naming convention score
    const namingScore = this.calculateNamingScore(node, patternCriteria);
    score += namingScore.score;
    totalCriteria += namingScore.total;

    // Relationship quality score
    const relationshipScore = this.calculateRelationshipScore(node, patternCriteria);
    score += relationshipScore.score;
    totalCriteria += relationshipScore.total;

    return totalCriteria > 0 ? score / totalCriteria : 0;
  }

  private calculateStructuralMatchScore(
    node: DomainNode,
    criteria: PatternCriteria
  ): { score: number; total: number } {
    let score = 0;
    const total = criteria.structuralRules.length;

    criteria.structuralRules.forEach(rule => {
      if (this.matchesStructuralRule(node, rule)) {
        score += 1;
      }
    });

    return { score, total };
  }

  private calculateBehavioralMatchScore(
    node: DomainNode,
    criteria: PatternCriteria
  ): { score: number; total: number } {
    let score = 0;
    const total = criteria.behavioralRules.length;

    criteria.behavioralRules.forEach(rule => {
      if (this.matchesBehavioralRule(node, rule)) {
        score += 1;
      }
    });

    return { score, total };
  }

  // Helper methods
  private hasProductHierarchy(nodes: DomainNode[], factoryNode: DomainNode): boolean {
    const products = nodes.filter(node =>
      factoryNode.relationships.some(rel =>
        rel.targetId === node.id && rel.type === 'creates'
      )
    );

    return products.length > 0 && products.some(product =>
      product.relationships.some(rel => rel.type === 'inherits')
    );
  }

  private findRelatedNode(
    nodes: DomainNode[],
    sourceId: string,
    role: string
  ): boolean {
    return nodes.some(node =>
      node.metadata.tags.includes(role) &&
      node.relationships.some(rel => rel.targetId === sourceId)
    );
  }
}

interface PatternCriteria {
  structuralRules: StructuralRule[];
  behavioralRules: BehavioralRule[];
  namingRules: NamingRule[];
  relationshipRules: RelationshipRule[];
}

interface StructuralRule {
  type: 'composition' | 'inheritance' | 'association';
  minCount?: number;
  maxCount?: number;
}

interface BehavioralRule {
  type: 'async' | 'sync' | 'event';
  required: boolean;
}

interface NamingRule {
  pattern: RegExp;
  required: boolean;
}

interface RelationshipRule {
  type: RelationType;
  strength: number;
  bidirectional: boolean;
} 