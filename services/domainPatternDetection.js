"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.domainPatternDetector = exports.DomainPatternDetector = void 0;
const monitoring_1 = require("./monitoring");
class DomainPatternDetector {
    constructor() { }
    static getInstance() {
        if (!this.instance) {
            this.instance = new DomainPatternDetector();
        }
        return this.instance;
    }
    async detectPatterns(domains, relationships) {
        try {
            const patterns = [];
            // Detect architectural patterns
            patterns.push(...this.detectArchitecturalPatterns(domains, relationships));
            // Detect structural patterns
            patterns.push(...this.detectStructuralPatterns(domains, relationships));
            // Detect behavioral patterns
            patterns.push(...this.detectBehavioralPatterns(domains, relationships));
            return patterns;
        }
        catch (error) {
            monitoring_1.monitoring.logError(error, { context: 'DomainPatternDetection' });
            throw error;
        }
    }
    detectArchitecturalPatterns(domains, relationships) {
        const patterns = [];
        // Detect Layered Architecture
        const layers = this.findLayeredStructure(domains, relationships);
        if (layers.length > 0) {
            patterns.push({
                id: 'layered-architecture',
                name: 'Layered Architecture',
                type: 'architectural',
                confidence: this.calculateLayerConfidence(layers),
                affectedNodes: layers.flat(),
                description: 'Domains organized in hierarchical layers'
            });
        }
        // Detect Microservices Architecture
        const services = this.findMicroservices(domains, relationships);
        if (services.length > 0) {
            patterns.push({
                id: 'microservices',
                name: 'Microservices Architecture',
                type: 'architectural',
                confidence: this.calculateServiceConfidence(services),
                affectedNodes: services.map(s => s.id),
                description: 'Independent, loosely coupled domain services'
            });
        }
        return patterns;
    }
    detectStructuralPatterns(domains, relationships) {
        const patterns = [];
        // Detect Aggregates
        const aggregates = this.findAggregates(domains, relationships);
        aggregates.forEach(aggregate => {
            patterns.push({
                id: `aggregate-${aggregate.root.id}`,
                name: 'Domain Aggregate',
                type: 'structural',
                confidence: this.calculateAggregateConfidence(aggregate),
                affectedNodes: [aggregate.root.id, ...aggregate.members.map(m => m.id)],
                description: 'Cluster of related domain entities'
            });
        });
        return patterns;
    }
    detectBehavioralPatterns(domains, relationships) {
        const patterns = [];
        // Detect Process Flows
        const flows = this.findProcessFlows(domains, relationships);
        flows.forEach(flow => {
            patterns.push({
                id: `process-flow-${flow.id}`,
                name: 'Process Flow',
                type: 'behavioral',
                confidence: this.calculateFlowConfidence(flow),
                affectedNodes: flow.steps.map(s => s.id),
                description: 'Sequential domain process flow'
            });
        });
        return patterns;
    }
    // Helper methods for pattern detection
    findLayeredStructure(domains, relationships) {
        const layers = [];
        const visited = new Set();
        // Find root nodes (no incoming dependencies)
        const incomingDeps = new Map();
        relationships.forEach(rel => {
            incomingDeps.set(rel.targetId, (incomingDeps.get(rel.targetId) || 0) + 1);
        });
        // Start with nodes that have no incoming dependencies
        const rootLayer = domains
            .filter(d => !incomingDeps.has(d.id))
            .map(d => d.id);
        if (rootLayer.length > 0) {
            layers.push(rootLayer);
            rootLayer.forEach(id => visited.add(id));
        }
        // Build subsequent layers
        while (true) {
            const nextLayer = domains
                .filter(d => !visited.has(d.id))
                .filter(d => {
                const deps = relationships
                    .filter(r => r.targetId === d.id)
                    .every(r => visited.has(r.sourceId));
                return deps;
            })
                .map(d => d.id);
            if (nextLayer.length === 0)
                break;
            layers.push(nextLayer);
            nextLayer.forEach(id => visited.add(id));
        }
        return layers;
    }
    findMicroservices(domains, relationships) {
        // Find domains with high cohesion and low coupling
        return domains.filter(domain => {
            const domainRels = relationships.filter(r => r.sourceId === domain.id || r.targetId === domain.id);
            // Calculate cohesion (internal relationships)
            const internalRels = domainRels.filter(r => r.sourceId === domain.id && r.targetId === domain.id);
            const cohesion = internalRels.length / Math.max(1, domainRels.length);
            // Calculate coupling (external relationships)
            const externalRels = domainRels.filter(r => r.sourceId !== domain.id || r.targetId !== domain.id);
            const coupling = externalRels.length / Math.max(1, domainRels.length);
            // A domain is considered a microservice if it has high cohesion and low coupling
            return cohesion > 0.7 && coupling < 0.3;
        });
    }
    findAggregates(domains, relationships) {
        const aggregates = [];
        // Find potential aggregate roots (entities with multiple dependents)
        const dependentCounts = new Map();
        relationships.forEach(rel => {
            dependentCounts.set(rel.sourceId, (dependentCounts.get(rel.sourceId) || 0) + 1);
        });
        // Consider domains with multiple dependents as potential aggregate roots
        domains
            .filter(d => (dependentCounts.get(d.id) || 0) > 2)
            .forEach(root => {
            // Find all members that are strongly connected to this root
            const members = domains.filter(d => {
                if (d.id === root.id)
                    return false;
                const directRel = relationships.find(r => (r.sourceId === root.id && r.targetId === d.id) ||
                    (r.sourceId === d.id && r.targetId === root.id));
                return directRel && directRel.strength > 0.7;
            });
            if (members.length > 0) {
                aggregates.push({ root, members });
            }
        });
        return aggregates;
    }
    findProcessFlows(domains, relationships) {
        const flows = [];
        const visited = new Set();
        // Find potential start points (domains with no incoming process relationships)
        const startPoints = domains.filter(d => !relationships.some(r => r.targetId === d.id && r.type === 'process'));
        startPoints.forEach(start => {
            if (visited.has(start.id))
                return;
            const steps = [start];
            visited.add(start.id);
            let currentNode = start;
            while (true) {
                // Find next step in the process
                const nextRel = relationships.find(r => r.sourceId === currentNode.id &&
                    r.type === 'process' &&
                    !visited.has(r.targetId));
                if (!nextRel)
                    break;
                const nextNode = domains.find(d => d.id === nextRel.targetId);
                if (!nextNode)
                    break;
                steps.push(nextNode);
                visited.add(nextNode.id);
                currentNode = nextNode;
            }
            if (steps.length > 1) {
                flows.push({
                    id: `flow-${start.id}`,
                    steps
                });
            }
        });
        return flows;
    }
    // Confidence calculation methods
    calculateLayerConfidence(layers) {
        if (layers.length === 0)
            return 0;
        // Calculate layer cohesion
        const layerCohesion = layers.reduce((sum, layer) => {
            return sum + (layer.length > 0 ? 1 : 0);
        }, 0) / layers.length;
        // Calculate layer separation
        const layerSeparation = layers.every((layer, i) => {
            if (i === 0)
                return true;
            return layer.length > 0;
        }) ? 1 : 0.5;
        // Calculate overall confidence
        return Math.min(1, (layerCohesion * 0.6 + layerSeparation * 0.4));
    }
    calculateServiceConfidence(services) {
        if (services.length === 0)
            return 0;
        // Calculate average service metrics
        const metrics = services.map(service => ({
            size: service.attributes.complexity,
            independence: 1 - service.relationships.length / 10, // Normalize by max expected relationships
            stability: service.attributes.stability || 0.5
        }));
        // Calculate overall confidence based on metrics
        const avgMetrics = metrics.reduce((sum, metric) => ({
            size: sum.size + metric.size,
            independence: sum.independence + metric.independence,
            stability: sum.stability + metric.stability
        }), { size: 0, independence: 0, stability: 0 });
        const confidence = (avgMetrics.size / services.length * 0.3 +
            avgMetrics.independence / services.length * 0.4 +
            avgMetrics.stability / services.length * 0.3);
        return Math.min(1, confidence);
    }
    calculateAggregateConfidence(aggregate) {
        if (!aggregate.root || aggregate.members.length === 0)
            return 0;
        // Calculate root strength
        const rootStrength = aggregate.root.attributes.complexity;
        // Calculate member cohesion
        const memberCohesion = aggregate.members.reduce((sum, member) => {
            const connection = member.relationships.find(r => r.targetId === aggregate.root.id || r.sourceId === aggregate.root.id);
            return sum + (connection?.strength || 0);
        }, 0) / aggregate.members.length;
        // Calculate boundary stability
        const boundaryStability = aggregate.members.every(member => member.relationships.every(r => r.targetId === aggregate.root.id ||
            aggregate.members.some(m => m.id === r.targetId))) ? 1 : 0.5;
        // Calculate overall confidence
        return Math.min(1, (rootStrength * 0.3 +
            memberCohesion * 0.4 +
            boundaryStability * 0.3));
    }
    calculateFlowConfidence(flow) {
        if (flow.steps.length < 2)
            return 0;
        // Calculate step connectivity
        const stepConnectivity = flow.steps.reduce((sum, step, index) => {
            if (index === 0)
                return sum;
            const prevStep = flow.steps[index - 1];
            const connection = step.relationships.find(r => r.sourceId === prevStep.id && r.type === 'process');
            return sum + (connection?.strength || 0);
        }, 0) / (flow.steps.length - 1);
        // Calculate flow linearity
        const flowLinearity = flow.steps.every((step, index) => {
            if (index === 0)
                return true;
            const prevStep = flow.steps[index - 1];
            return step.relationships.some(r => r.sourceId === prevStep.id && r.type === 'process');
        }) ? 1 : 0.6;
        // Calculate overall confidence
        return Math.min(1, (stepConnectivity * 0.7 + flowLinearity * 0.3));
    }
}
exports.DomainPatternDetector = DomainPatternDetector;
exports.domainPatternDetector = DomainPatternDetector.getInstance();
