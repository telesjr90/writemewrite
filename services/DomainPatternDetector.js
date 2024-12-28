"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DomainPatternDetector = void 0;
class DomainPatternDetector {
    detectArchitecturalPatterns(nodes) {
        const patterns = [];
        // Layered Architecture Pattern
        if (this.hasLayeredArchitecture(nodes)) {
            patterns.push({
                id: 'layered_architecture',
                name: 'Layered Architecture',
                type: 'architectural',
                confidence: this.calculateLayeredConfidence(nodes),
                affectedNodes: nodes.map(n => n.id),
                description: 'System exhibits a clear layered architectural pattern with distinct responsibilities',
                recommendations: [
                    'Maintain strict layer dependencies',
                    'Consider implementing layer interfaces',
                    'Monitor layer coupling metrics'
                ]
            });
        }
        // Microservices Pattern
        if (this.hasMicroservicesArchitecture(nodes)) {
            patterns.push({
                id: 'microservices',
                name: 'Microservices Architecture',
                type: 'architectural',
                confidence: this.calculateMicroservicesConfidence(nodes),
                affectedNodes: this.findMicroserviceNodes(nodes),
                description: 'System is organized as loosely coupled services',
                recommendations: [
                    'Implement service discovery',
                    'Consider API gateway pattern',
                    'Monitor service boundaries'
                ]
            });
        }
        // Event-Driven Architecture
        if (this.hasEventDrivenArchitecture(nodes)) {
            patterns.push({
                id: 'event_driven',
                name: 'Event-Driven Architecture',
                type: 'architectural',
                confidence: this.calculateEventDrivenConfidence(nodes),
                affectedNodes: this.findEventDrivenNodes(nodes),
                description: 'System components communicate through events',
                recommendations: [
                    'Implement event sourcing',
                    'Consider message queues',
                    'Monitor event flow'
                ]
            });
        }
        return patterns;
    }
    detectStructuralPatterns(nodes) {
        const patterns = [];
        // Repository Pattern
        if (this.hasRepositoryPattern(nodes)) {
            patterns.push({
                id: 'repository',
                name: 'Repository Pattern',
                type: 'structural',
                confidence: this.calculateRepositoryConfidence(nodes),
                affectedNodes: this.findRepositoryNodes(nodes),
                description: 'Data access is abstracted through repositories',
                recommendations: [
                    'Implement unit of work pattern',
                    'Consider caching strategy',
                    'Monitor query performance'
                ]
            });
        }
        // Facade Pattern
        if (this.hasFacadePattern(nodes)) {
            patterns.push({
                id: 'facade',
                name: 'Facade Pattern',
                type: 'structural',
                confidence: this.calculateFacadeConfidence(nodes),
                affectedNodes: this.findFacadeNodes(nodes),
                description: 'Complex subsystems are simplified through facades',
                recommendations: [
                    'Keep facades lightweight',
                    'Monitor facade complexity',
                    'Consider multiple facades for different clients'
                ]
            });
        }
        // Composite Pattern
        if (this.hasCompositePattern(nodes)) {
            patterns.push({
                id: 'composite',
                name: 'Composite Pattern',
                type: 'structural',
                confidence: this.calculateCompositeConfidence(nodes),
                affectedNodes: this.findCompositeNodes(nodes),
                description: 'Objects are composed into tree structures',
                recommendations: [
                    'Maintain component interface consistency',
                    'Consider lazy loading for deep trees',
                    'Monitor recursion depth'
                ]
            });
        }
        return patterns;
    }
    detectBehavioralPatterns(nodes) {
        const patterns = [];
        // Observer Pattern
        if (this.hasObserverPattern(nodes)) {
            patterns.push({
                id: 'observer',
                name: 'Observer Pattern',
                type: 'behavioral',
                confidence: this.calculateObserverConfidence(nodes),
                affectedNodes: this.findObserverNodes(nodes),
                description: 'Components communicate through subscription mechanism',
                recommendations: [
                    'Implement unsubscribe mechanism',
                    'Consider weak references',
                    'Monitor observer chain length'
                ]
            });
        }
        // Strategy Pattern
        if (this.hasStrategyPattern(nodes)) {
            patterns.push({
                id: 'strategy',
                name: 'Strategy Pattern',
                type: 'behavioral',
                confidence: this.calculateStrategyConfidence(nodes),
                affectedNodes: this.findStrategyNodes(nodes),
                description: 'Algorithms can be selected at runtime',
                recommendations: [
                    'Keep strategies interchangeable',
                    'Consider default strategy',
                    'Monitor strategy selection metrics'
                ]
            });
        }
        // Command Pattern
        if (this.hasCommandPattern(nodes)) {
            patterns.push({
                id: 'command',
                name: 'Command Pattern',
                type: 'behavioral',
                confidence: this.calculateCommandConfidence(nodes),
                affectedNodes: this.findCommandNodes(nodes),
                description: 'Operations are encapsulated as objects',
                recommendations: [
                    'Implement command history',
                    'Consider command queuing',
                    'Monitor command execution time'
                ]
            });
        }
        return patterns;
    }
    hasLayeredArchitecture(nodes) {
        const layers = this.identifyLayers(nodes);
        return layers.length >= 3 && this.hasProperLayerDependencies(layers);
    }
    hasMicroservicesArchitecture(nodes) {
        return nodes.some(node => node.metadata.tags.includes('service') &&
            node.relationships.every(rel => rel.type === 'associates' || rel.type === 'depends_on'));
    }
    hasEventDrivenArchitecture(nodes) {
        return nodes.some(node => node.metadata.tags.includes('event') ||
            node.relationships.some(rel => rel.metadata?.eventBased === true));
    }
    hasRepositoryPattern(nodes) {
        return nodes.some(node => node.name.toLowerCase().includes('repository') &&
            node.relationships.some(rel => rel.type === 'implements'));
    }
    hasFacadePattern(nodes) {
        return nodes.some(node => node.metadata.tags.includes('facade') &&
            node.relationships.length > 3);
    }
    hasCompositePattern(nodes) {
        return nodes.some(node => node.relationships.filter(rel => rel.type === 'composes').length > 1);
    }
    hasObserverPattern(nodes) {
        return nodes.some(node => node.relationships.filter(rel => rel.type === 'associates' && rel.bidirectional).length > 1);
    }
    hasStrategyPattern(nodes) {
        return nodes.some(node => node.metadata.tags.includes('strategy') &&
            node.relationships.some(rel => rel.type === 'implements'));
    }
    hasCommandPattern(nodes) {
        return nodes.some(node => node.metadata.tags.includes('command') &&
            node.relationships.some(rel => rel.type === 'implements'));
    }
    // Helper methods for confidence calculation
    calculatePatternConfidence(matchingNodes, totalNodes, patternComplexity) {
        const coverage = matchingNodes / totalNodes;
        const complexity = Math.min(patternComplexity, 1);
        return (coverage + complexity) / 2;
    }
    // Helper methods for finding affected nodes
    findNodesWithRelationType(nodes, relationType) {
        return nodes
            .filter(node => node.relationships.some(rel => rel.type === relationType))
            .map(node => node.id);
    }
}
exports.DomainPatternDetector = DomainPatternDetector;
