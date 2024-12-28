"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.domainMetricsCalculator = exports.DomainMetricsCalculator = void 0;
const monitoring_1 = require("../../services/monitoring");
class DomainMetricsCalculator {
    constructor() { }
    static getInstance() {
        if (!this.instance) {
            this.instance = new DomainMetricsCalculator();
        }
        return this.instance;
    }
    calculateMetrics(domain, allDomains, relationships) {
        try {
            const stability = this.calculateStabilityMetrics(domain, relationships);
            const coupling = this.calculateCouplingMetrics(domain, relationships);
            const cohesion = this.calculateCohesionMetrics(domain);
            const complexity = this.calculateComplexityMetrics(domain);
            const quality = this.calculateQualityMetrics(domain, stability, coupling, cohesion, complexity);
            const evolution = this.calculateEvolutionMetrics(domain);
            monitoring_1.monitoring.logEvent('metrics_calculation_complete', {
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
        }
        catch (error) {
            monitoring_1.monitoring.logEvent('metrics_calculation_error', {
                domainId: domain.id,
                error: error instanceof Error ? error.message : 'Unknown error'
            });
            throw error;
        }
    }
    calculateStabilityMetrics(domain, relationships) {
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
    calculateCouplingMetrics(domain, relationships) {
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
    calculateCohesionMetrics(domain) {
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
    calculateComplexityMetrics(domain) {
        const cyclomaticComplexity = this.calculateCyclomaticComplexity(domain);
        const cognitiveComplexity = this.calculateCognitiveComplexity(domain);
        const halsteadComplexity = this.calculateHalsteadComplexity(domain);
        const maintainabilityIndex = this.calculateMaintainabilityIndex(cyclomaticComplexity, halsteadComplexity, domain);
        return {
            cyclomatic: cyclomaticComplexity,
            cognitive: cognitiveComplexity,
            halstead: halsteadComplexity,
            maintainability: maintainabilityIndex
        };
    }
    calculateQualityMetrics(domain, stability, coupling, cohesion, complexity) {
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
    calculateEvolutionMetrics(domain) {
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
    calculateRelationshipStability(domainId, relationships) {
        const domainRelationships = relationships.filter(r => r.sourceId === domainId || r.targetId === domainId);
        if (domainRelationships.length === 0)
            return 1;
        const stabilityScores = domainRelationships.map(r => r.strength);
        return stabilityScores.reduce((sum, score) => sum + score, 0) / stabilityScores.length;
    }
    calculateConceptualCohesion(domain) {
        return domain.metrics?.cohesion || 0.5;
    }
    calculateStructuralCohesion(domain) {
        return domain.attributes.cohesion || 0.5;
    }
    calculateSemanticCohesion(domain) {
        return domain.attributes.semanticCohesion || 0.5;
    }
    calculateCyclomaticComplexity(domain) {
        return domain.attributes.complexity || 1;
    }
    calculateCognitiveComplexity(domain) {
        return domain.attributes.cognitiveComplexity || 1;
    }
    calculateHalsteadComplexity(domain) {
        return domain.attributes.halsteadComplexity || 1;
    }
    calculateMaintainabilityIndex(cyclomaticComplexity, halsteadComplexity, domain) {
        const loc = domain.attributes.linesOfCode || 100;
        const maintainabilityIndex = Math.max(0, 171 - 5.2 * Math.log(halsteadComplexity) - 0.23 * cyclomaticComplexity - 16.2 * Math.log(loc)) / 171;
        return maintainabilityIndex;
    }
    calculateTestability(domain, complexity) {
        const testCoverage = domain.attributes.testCoverage || 0;
        return (testCoverage + (1 - complexity.cognitive / 10)) / 2;
    }
    calculateReusability(coupling, cohesion) {
        return (cohesion.overall + (1 - coupling.instability)) / 2;
    }
    calculateChangeFrequency(domain) {
        return domain.attributes.changeFrequency || 0;
    }
    calculateGrowthRate(domain) {
        return domain.attributes.growthRate || 0;
    }
}
exports.DomainMetricsCalculator = DomainMetricsCalculator;
exports.domainMetricsCalculator = DomainMetricsCalculator.getInstance();
