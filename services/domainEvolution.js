"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.domainEvolutionTracker = exports.DomainEvolutionTracker = void 0;
const monitoring_1 = require("./monitoring");
class DomainEvolutionTracker {
    constructor() { }
    static getInstance() {
        if (!this.instance) {
            this.instance = new DomainEvolutionTracker();
        }
        return this.instance;
    }
    async trackEvolution(currentDomains, previousDomains, currentRelationships, previousRelationships) {
        try {
            const changes = this.detectChanges(currentDomains, previousDomains, currentRelationships, previousRelationships);
            const metrics = this.calculateEvolutionMetrics(changes);
            return { changes, metrics };
        }
        catch (error) {
            monitoring_1.monitoring.logError(error, { context: 'DomainEvolution' });
            throw error;
        }
    }
    detectChanges(currentDomains, previousDomains, currentRelationships, previousRelationships) {
        const changes = [];
        // Detect domain additions
        const addedDomains = currentDomains.filter(d => !previousDomains.find(pd => pd.id === d.id));
        changes.push(...addedDomains.map(d => ({
            type: 'addition',
            domainId: d.id,
            details: `New domain "${d.name}" added`,
            impact: 'medium'
        })));
        // Detect domain removals
        const removedDomains = previousDomains.filter(d => !currentDomains.find(cd => cd.id === d.id));
        changes.push(...removedDomains.map(d => ({
            type: 'removal',
            domainId: d.id,
            details: `Domain "${d.name}" removed`,
            impact: 'high'
        })));
        // Detect domain modifications
        currentDomains.forEach(domain => {
            const previousDomain = previousDomains.find(pd => pd.id === domain.id);
            if (!previousDomain)
                return;
            if (this.hasDomainChanged(domain, previousDomain)) {
                changes.push({
                    type: 'modification',
                    domainId: domain.id,
                    details: `Domain "${domain.name}" modified`,
                    impact: this.assessChangeImpact(domain, previousDomain)
                });
            }
        });
        return changes;
    }
    hasDomainChanged(current, previous) {
        return (current.type !== previous.type ||
            current.attributes.complexity !== previous.attributes.complexity ||
            current.attributes.stability !== previous.attributes.stability ||
            current.attributes.importance !== previous.attributes.importance ||
            current.attributes.maturity !== previous.attributes.maturity);
    }
    assessChangeImpact(current, previous) {
        const stabilityChange = Math.abs(current.attributes.stability - previous.attributes.stability);
        const complexityChange = Math.abs(current.attributes.complexity - previous.attributes.complexity);
        if (stabilityChange > 0.3 || complexityChange > 0.3)
            return 'high';
        if (stabilityChange > 0.1 || complexityChange > 0.1)
            return 'medium';
        return 'low';
    }
    calculateEvolutionMetrics(changes) {
        const breakingChanges = changes.filter(c => c.impact === 'high').length;
        const totalChanges = changes.length;
        return {
            stabilityScore: Math.max(0, 1 - breakingChanges / totalChanges),
            evolutionRate: totalChanges / 100, // Normalize to 0-1 range
            breakingChanges
        };
    }
}
exports.DomainEvolutionTracker = DomainEvolutionTracker;
exports.domainEvolutionTracker = DomainEvolutionTracker.getInstance();
