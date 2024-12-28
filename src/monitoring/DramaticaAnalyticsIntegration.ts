import { 
    DramaticaAnalyticsEvent, 
    AnalyticsMetrics 
} from '../types/analytics';
import { 
    DramaticaPerformanceMetrics, 
    DramaticaMetrics 
} from '../types/monitoring';
import { AnalyticsMonitoringIntegration } from '../types/integration/analyticsMonitoring';
import { DramaticaNarrativeAnalysis } from '../types/narrative';

export class DramaticaAnalyticsIntegration implements AnalyticsMonitoringIntegration {
    private analyticsEvents: DramaticaAnalyticsEvent[] = [];
    private performanceMetrics: DramaticaPerformanceMetrics[] = [];

    public trackAnalysis(analysis: DramaticaNarrativeAnalysis): void {
        const event: DramaticaAnalyticsEvent = {
            name: 'dramatica_analysis_complete',
            category: 'analysis',
            timestamp: Date.now(),
            dramaticaContext: {
                analysisType: 'structure',
                confidence: analysis.structure.coherence,
                throughlineType: Object.keys(analysis.structure.throughlines)[0]
            },
            performance: {
                analysisTime: this.calculateAnalysisTime(analysis),
                complexityScore: this.calculateComplexityScore(analysis)
            },
            data: {
                throughlineCount: Object.keys(analysis.structure.throughlines).length,
                characterCount: analysis.characters.length,
                themeCount: analysis.themes.length
            }
        };

        this.analyticsEvents.push(event);
        this.trackToAnalytics(event);
    }

    public trackPerformance(metrics: DramaticaPerformanceMetrics): void {
        this.performanceMetrics.push(metrics);
        
        if (this.shouldReportPerformance(metrics)) {
            this.reportPerformanceIssue(metrics);
        }
    }

    public generateReport() {
        return {
            analytics: this.generateAnalyticsMetrics(),
            performance: this.generatePerformanceMetrics(),
            validation: this.generateValidationReport()
        };
    }

    private generateAnalyticsMetrics(): AnalyticsMetrics {
        const dramaticaMetrics = this.calculateDramaticaMetrics();
        
        return {
            sessionDuration: this.calculateSessionDuration(),
            pageViews: this.analyticsEvents.length,
            interactions: this.calculateInteractions(),
            dramatica: dramaticaMetrics
        };
    }

    private calculateDramaticaMetrics() {
        return {
            analysisCount: this.analyticsEvents.length,
            averageAnalysisTime: this.calculateAverageAnalysisTime(),
            throughlineDistribution: this.calculateThroughlineDistribution(),
            characterArchetypeDistribution: this.calculateArchetypeDistribution()
        };
    }

    private trackToAnalytics(event: DramaticaAnalyticsEvent): void {
        // Implementation of analytics tracking
        if (typeof window !== 'undefined' && window.gtag) {
            window.gtag('event', event.name, {
                event_category: event.category,
                event_label: event.dramaticaContext.analysisType,
                value: event.performance.complexityScore
            });
        }
    }
} 