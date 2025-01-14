import { DramaticaAnalyticsEvent, AnalyticsMetrics } from '../analytics';
import { DramaticaMetrics, DramaticaPerformanceMetrics } from '../monitoring';
import { DramaticaNarrativeAnalysis } from '../narrative';

export interface AnalyticsMonitoringIntegration {
    trackAnalysis(analysis: DramaticaNarrativeAnalysis): void;
    trackPerformance(metrics: DramaticaPerformanceMetrics): void;
    generateReport(): {
        analytics: AnalyticsMetrics;
        performance: DramaticaPerformanceMetrics;
        validation: {
            errors: string[];
            warnings: string[];
        };
    };
}

export interface MonitoringEvent {
    timestamp: number;
    type: 'analysis' | 'performance' | 'error';
    data: DramaticaAnalyticsEvent | DramaticaMetrics;
    context: {
        userId?: string;
        sessionId: string;
        environment: 'development' | 'production';
    };
}

export interface PerformanceThresholds {
    analysisTime: {
        warning: number;
        error: number;
    };
    complexity: {
        warning: number;
        error: number;
    };
    validation: {
        minThroughlineBalance: number;
        minCharacterConsistency: number;
        minThematicCoherence: number;
    };
} 