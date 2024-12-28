import { BeliefSystemStructure } from '../types/beliefSystem';
import { CognitiveAnalysis } from '../types/cognitive';
import { DomainAnalysis } from '../types/domain';
import { 
  ImpactAnalysis, 
  Impact, 
  ImpactConnection,
  ImpactMetric,
  ImpactTimelineEvent,
  ImpactAnalysisOptions 
} from '../types/impact';
import { monitoring } from './monitoring';

export interface AnalysisResult {
  beliefSystem: BeliefSystemStructure;
  cognitiveAnalysis: CognitiveAnalysis;
  domainAnalysis: DomainAnalysis;
  impactAnalysis: ImpactAnalysis;
}

interface ImpactDetectionResult {
  impacts: Impact[];
  connections: ImpactConnection[];
  confidence: number;
}

interface ImpactMetricsResult {
  metrics: ImpactMetric[];
  timeline: ImpactTimelineEvent[];
}

export class AnalysisService {
  private static instance: AnalysisService;

  private constructor() {}

  static getInstance(): AnalysisService {
    if (!AnalysisService.instance) {
      AnalysisService.instance = new AnalysisService();
    }
    return AnalysisService.instance;
  }

  async analyzeText(text: string, options?: ImpactAnalysisOptions): Promise<AnalysisResult> {
    try {
      monitoring.logEvent('analysis_started', { textLength: text.length });

      const [
        beliefSystem,
        cognitiveAnalysis,
        domainAnalysis,
        impactAnalysis
      ] = await Promise.all([
        this.analyzeBeliefSystem(text),
        this.analyzeCognitive(text),
        this.analyzeDomain(text),
        this.analyzeImpacts(text, options)
      ]);

      monitoring.logEvent('analysis_completed', {
        beliefSystemConfidence: beliefSystem.hierarchy.core.stability,
        cognitiveConfidence: cognitiveAnalysis.metadata.confidence,
        domainConfidence: domainAnalysis.metadata.confidence,
        impactConfidence: impactAnalysis.metadata.confidence
      });

      return {
        beliefSystem,
        cognitiveAnalysis,
        domainAnalysis,
        impactAnalysis
      };
    } catch (error) {
      monitoring.logError('analysis_failed', error as Error);
      throw error;
    }
  }

  private async analyzeImpacts(text: string, options?: ImpactAnalysisOptions): Promise<ImpactAnalysis> {
    const startTime = Date.now();

    try {
      // Detect impacts and their relationships
      const detectionResult = await this.detectImpacts(text);

      // Calculate metrics and timeline if requested
      const metricsResult = options?.includeMetrics || options?.includeTimeline
        ? await this.calculateImpactMetrics(detectionResult.impacts)
        : { metrics: [], timeline: [] };

      // Filter and sort results based on options
      const filteredImpacts = this.filterImpacts(detectionResult.impacts, options?.filters);
      const sortedImpacts = this.sortImpacts(filteredImpacts, options?.sort);

      const endTime = Date.now();
      const processingTime = endTime - startTime;

      const result: ImpactAnalysis = {
        impacts: sortedImpacts,
        connections: detectionResult.connections,
        metrics: metricsResult.metrics,
        timeline: metricsResult.timeline,
        metadata: {
          timestamp: endTime,
          confidence: detectionResult.confidence,
          coverage: {
            categories: this.extractCategories(sortedImpacts),
            timeframe: {
              start: options?.timeframeStart || new Date(),
              end: options?.timeframeEnd || new Date()
            }
          },
          summary: {
            totalImpacts: sortedImpacts.length,
            criticalImpacts: sortedImpacts.filter(i => i.magnitude > 0.8).length,
            mitigatedImpacts: sortedImpacts.filter(i => i.status === 'mitigated').length,
            averageConfidence: detectionResult.confidence
          }
        }
      };

      monitoring.logEvent('impact_analysis_completed', {
        processingTime,
        impactCount: result.impacts.length,
        confidence: result.metadata.confidence
      });

      return result;
    } catch (error) {
      monitoring.logError('impact_analysis_failed', error as Error);
      throw error;
    }
  }

  private async detectImpacts(text: string): Promise<ImpactDetectionResult> {
    // Implementation would use NLP/ML to detect impacts
    // This is a placeholder implementation
    return {
      impacts: [],
      connections: [],
      confidence: 0.8
    };
  }

  private async calculateImpactMetrics(impacts: Impact[]): Promise<ImpactMetricsResult> {
    // Implementation would calculate metrics and timeline
    // This is a placeholder implementation
    return {
      metrics: [],
      timeline: []
    };
  }

  private filterImpacts(impacts: Impact[], filters?: ImpactAnalysisOptions['filters']): Impact[] {
    if (!filters) return impacts;

    return impacts.filter(impact => {
      const categoryMatch = !filters.categories || 
        filters.categories.includes(impact.category);
      const severityMatch = !filters.severity || 
        this.getSeverityLevel(impact.magnitude) === filters.severity;
      const statusMatch = !filters.status || 
        impact.status === filters.status;
      const confidenceMatch = !filters.minConfidence || 
        impact.confidence >= filters.minConfidence;
      const magnitudeMatch = !filters.minMagnitude || 
        impact.magnitude >= filters.minMagnitude;

      return categoryMatch && severityMatch && statusMatch && 
        confidenceMatch && magnitudeMatch;
    });
  }

  private sortImpacts(impacts: Impact[], sort?: ImpactAnalysisOptions['sort']): Impact[] {
    if (!sort) return impacts;

    return [...impacts].sort((a, b) => {
      const aValue = sort.field === 'effectCount' ? a.effects.length :
        sort.field === 'averageSeverity' ? this.calculateAverageSeverity(a) :
        a[sort.field];

      const bValue = sort.field === 'effectCount' ? b.effects.length :
        sort.field === 'averageSeverity' ? this.calculateAverageSeverity(b) :
        b[sort.field];

      return sort.direction === 'asc' ? 
        (aValue as number) - (bValue as number) :
        (bValue as number) - (aValue as number);
    });
  }

  private getSeverityLevel(magnitude: number): string {
    if (magnitude >= 0.8) return 'critical';
    if (magnitude >= 0.6) return 'high';
    if (magnitude >= 0.4) return 'medium';
    return 'low';
  }

  private calculateAverageSeverity(impact: Impact): number {
    if (!impact.effects.length) return 0;
    return impact.effects.reduce((sum, effect) => sum + effect.severity, 0) / 
      impact.effects.length;
  }

  private extractCategories(impacts: Impact[]): string[] {
    return Array.from(new Set(impacts.map(i => i.category)));
  }

  async analyzeCognitive(text: string): Promise<CognitiveAnalysis> {
    try {
      const response = await fetch('/api/analysis/cognitive', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ text })
      });

      if (!response.ok) {
        throw new Error('Cognitive analysis failed');
      }

      return response.json();
    } catch (error) {
      console.error('Cognitive analysis error:', error);
      throw error;
    }
  }

  // Existing methods for belief system, cognitive, and domain analysis...
}

export const analysisService = AnalysisService.getInstance();
export const analyzeText = (text: string, options?: ImpactAnalysisOptions) => 
  analysisService.analyzeText(text, options); 