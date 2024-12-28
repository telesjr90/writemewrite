export interface AnalyticsConfig {
    sampleRate?: number;
    batchSize?: number;
    dramaticaTracking?: {
        throughlineAnalysis: boolean;
        characterAnalysis: boolean;
        quadAnalysis: boolean;
    };
}

export interface AnalyticsEvent {
    name: string;
    category: string;
    timestamp: number;
    data?: Record<string, any>;
}

// Add Dramatica-specific events
export interface DramaticaAnalyticsEvent extends AnalyticsEvent {
    dramaticaContext: {
        throughlineType?: string;
        quadrant?: string;
        archetype?: string;
        analysisType: 'structure' | 'character' | 'theme' | 'relationship';
        confidence: number;
    };
    performance: {
        analysisTime: number;
        complexityScore: number;
    };
}

export interface AnalyticsMetrics {
    sessionDuration: number;
    pageViews: number;
    interactions: number;
    dramatica?: {
        analysisCount: number;
        averageAnalysisTime: number;
        throughlineDistribution: Record<string, number>;
        characterArchetypeDistribution: Record<string, number>;
    };
} 