"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.domainRelationshipAnalyzer = exports.DomainRelationshipAnalyzer = void 0;
const monitoring_1 = require("./monitoring");
class DomainRelationshipAnalyzer {
    constructor() { }
    static getInstance() {
        if (!this.instance) {
            this.instance = new DomainRelationshipAnalyzer();
        }
        return this.instance;
    }
    async analyzeRelationships(domains, relationships) {
        try {
            const clusters = this.identifyClusters(domains, relationships);
            const metrics = this.calculateMetrics(relationships, domains.length);
            const recommendations = this.generateRecommendations(clusters, metrics);
            return { clusters, metrics, recommendations };
        }
        catch (error) {
            monitoring_1.monitoring.logError(error, { context: 'DomainRelationshipAnalysis' });
            throw error;
        }
    }
    identifyClusters(domains, relationships) {
        const clusters = [];
        const visited = new Set();
        domains.forEach(domain => {
            if (visited.has(domain.id))
                return;
            const cluster = this.expandCluster(domain.id, domains, relationships, visited);
            if (cluster.domains.length > 1) {
                clusters.push(cluster);
            }
        });
        return clusters;
    }
    expandCluster(startDomainId, domains, relationships, visited) {
        const clusterDomains = [startDomainId];
        const queue = [startDomainId];
        visited.add(startDomainId);
        while (queue.length > 0) {
            const currentId = queue.shift();
            const relatedDomains = relationships
                .filter(r => (r.sourceId === currentId || r.targetId === currentId) &&
                r.strength >= 0.7 // Strong relationship threshold
            )
                .map(r => r.sourceId === currentId ? r.targetId : r.sourceId);
            relatedDomains.forEach(domainId => {
                if (!visited.has(domainId)) {
                    visited.add(domainId);
                    queue.push(domainId);
                    clusterDomains.push(domainId);
                }
            });
        }
        const { cohesion, coupling } = this.calculateClusterMetrics(clusterDomains, relationships);
        return {
            id: `cluster-${startDomainId}`,
            domains: clusterDomains,
            cohesion,
            coupling
        };
    }
    calculateClusterMetrics(clusterDomains, relationships) {
        const internalRelationships = relationships.filter(r => clusterDomains.includes(r.sourceId) && clusterDomains.includes(r.targetId));
        const externalRelationships = relationships.filter(r => (clusterDomains.includes(r.sourceId) && !clusterDomains.includes(r.targetId)) ||
            (!clusterDomains.includes(r.sourceId) && clusterDomains.includes(r.targetId)));
        const maxPossibleRelationships = (clusterDomains.length * (clusterDomains.length - 1)) / 2;
        const cohesion = internalRelationships.length / Math.max(1, maxPossibleRelationships);
        const coupling = externalRelationships.length / Math.max(1, relationships.length);
        return { cohesion, coupling };
    }
    calculateMetrics(relationships, totalDomains) {
        const maxPossibleRelationships = (totalDomains * (totalDomains - 1)) / 2;
        const relationshipDensity = relationships.length / maxPossibleRelationships;
        const averageStrength = relationships.reduce((sum, r) => sum + r.strength, 0) /
            relationships.length;
        return {
            overallCohesion: relationshipDensity,
            overallCoupling: 1 - relationshipDensity,
            relationshipDensity,
            averageStrength
        };
    }
    generateRecommendations(clusters, metrics) {
        const recommendations = [];
        if (metrics.overallCoupling > 0.7) {
            recommendations.push('Consider reducing coupling between domains');
        }
        if (metrics.overallCohesion < 0.3) {
            recommendations.push('Consider strengthening relationships within domains');
        }
        clusters.forEach(cluster => {
            if (cluster.coupling > 0.7) {
                recommendations.push(`Consider refactoring cluster with domains [${cluster.domains.join(', ')}] to reduce coupling`);
            }
        });
        return recommendations;
    }
}
exports.DomainRelationshipAnalyzer = DomainRelationshipAnalyzer;
exports.domainRelationshipAnalyzer = DomainRelationshipAnalyzer.getInstance();
