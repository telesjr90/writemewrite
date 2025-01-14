import { AnalyticsEvent } from '../analytics';
import { MonitoringConfig } from '../monitoring';

export interface DramaticaAnalysisConfig {
    analytics: {
        enabled: boolean;
        events: AnalyticsEvent[];
    };
    monitoring: MonitoringConfig;
    accessibility: {
        outputFormat: 'detailed' | 'simplified';
        includeVisualMaps: boolean;
    };
}

export interface DramaticaAnalysisResult {
    narrative: DramaticaNarrativeAnalysis;
    characters: CharacterAnalysis[];
    performance: {
        analysisTime: number;
        complexityScore: number;
    };
} 