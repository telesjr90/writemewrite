"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.analyzeText = exports.analysisService = exports.AnalysisService = void 0;
const monitoring_1 = require("./monitoring");
class AnalysisService {
    constructor() { }
    static getInstance() {
        if (!AnalysisService.instance) {
            AnalysisService.instance = new AnalysisService();
        }
        return AnalysisService.instance;
    }
    async analyzeText(text, options) {
        try {
            monitoring_1.monitoring.logEvent('analysis_started', { textLength: text.length });
            const [beliefSystem, cognitiveAnalysis, domainAnalysis, impactAnalysis] = await Promise.all([
                this.analyzeBeliefSystem(text),
                this.analyzeCognitive(text),
                this.analyzeDomain(text),
                this.analyzeImpacts(text, options)
            ]);
            monitoring_1.monitoring.logEvent('analysis_completed', {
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
        }
        catch (error) {
            monitoring_1.monitoring.logError('analysis_failed', error);
            throw error;
        }
    }
    async analyzeImpacts(text, options) {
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
            const result = {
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
            monitoring_1.monitoring.logEvent('impact_analysis_completed', {
                processingTime,
                impactCount: result.impacts.length,
                confidence: result.metadata.confidence
            });
            return result;
        }
        catch (error) {
            monitoring_1.monitoring.logError('impact_analysis_failed', error);
            throw error;
        }
    }
    async detectImpacts(text) {
        // Implementation would use NLP/ML to detect impacts
        // This is a placeholder implementation
        return {
            impacts: [],
            connections: [],
            confidence: 0.8
        };
    }
    async calculateImpactMetrics(impacts) {
        // Implementation would calculate metrics and timeline
        // This is a placeholder implementation
        return {
            metrics: [],
            timeline: []
        };
    }
    filterImpacts(impacts, filters) {
        if (!filters)
            return impacts;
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
    sortImpacts(impacts, sort) {
        if (!sort)
            return impacts;
        return [...impacts].sort((a, b) => {
            const aValue = sort.field === 'effectCount' ? a.effects.length :
                sort.field === 'averageSeverity' ? this.calculateAverageSeverity(a) :
                    a[sort.field];
            const bValue = sort.field === 'effectCount' ? b.effects.length :
                sort.field === 'averageSeverity' ? this.calculateAverageSeverity(b) :
                    b[sort.field];
            return sort.direction === 'asc' ?
                aValue - bValue :
                bValue - aValue;
        });
    }
    getSeverityLevel(magnitude) {
        if (magnitude >= 0.8)
            return 'critical';
        if (magnitude >= 0.6)
            return 'high';
        if (magnitude >= 0.4)
            return 'medium';
        return 'low';
    }
    calculateAverageSeverity(impact) {
        if (!impact.effects.length)
            return 0;
        return impact.effects.reduce((sum, effect) => sum + effect.severity, 0) /
            impact.effects.length;
    }
    extractCategories(impacts) {
        return Array.from(new Set(impacts.map(i => i.category)));
    }
    async analyzeCognitive(text) {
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
        }
        catch (error) {
            console.error('Cognitive analysis error:', error);
            throw error;
        }
    }
}
exports.AnalysisService = AnalysisService;
exports.analysisService = AnalysisService.getInstance();
const analyzeText = (text, options) => exports.analysisService.analyzeText(text, options);
exports.analyzeText = analyzeText;
