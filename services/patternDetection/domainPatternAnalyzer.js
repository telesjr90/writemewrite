"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.domainPatternAnalyzer = exports.DomainPatternAnalyzer = void 0;
const monitoring_1 = require("../../services/monitoring");
class DomainPatternAnalyzer {
    constructor() { }
    static getInstance() {
        if (!this.instance) {
            this.instance = new DomainPatternAnalyzer();
        }
        return this.instance;
    }
    async analyzePatterns(domains, relationships) {
        const patterns = [];
        try {
            // Detect cyclic dependencies
            const cyclicPatterns = this.detectCyclicDependencies(domains, relationships);
            patterns.push(...cyclicPatterns);
            // Detect hub patterns
            const hubPatterns = this.detectHubPatterns(domains, relationships);
            patterns.push(...hubPatterns);
            // Detect unstable dependencies
            const unstablePatterns = this.detectUnstableDependencies(domains, relationships);
            patterns.push(...unstablePatterns);
            monitoring_1.monitoring.logEvent('pattern_detection_complete', {
                totalPatterns: patterns.length,
                types: {
                    cyclic: cyclicPatterns.length,
                    hub: hubPatterns.length,
                    unstable: unstablePatterns.length
                }
            });
            return patterns;
        }
        catch (error) {
            monitoring_1.monitoring.logEvent('pattern_detection_error', {
                error: error instanceof Error ? error.message : 'Unknown error'
            });
            throw error;
        }
    }
    detectCyclicDependencies(domains, relationships) {
        // Implementation of cycle detection algorithm
        const cycles = this.findCycles(relationships);
        return cycles.map(cycle => ({
            id: `cycle-${cycle.join('-')}`,
            name: 'Cyclic Dependency',
            type: 'cyclic_dependency',
            description: 'A circular dependency between domains',
            confidence: 0.9,
            affected_domains: cycle
        }));
    }
    detectHubPatterns(domains, relationships) {
        const patterns = [];
        const connectionCounts = new Map();
        // Initialize connection counts
        domains.forEach(domain => {
            connectionCounts.set(domain.id, { incoming: 0, outgoing: 0 });
        });
        // Count connections
        relationships.forEach(rel => {
            const source = connectionCounts.get(rel.sourceId);
            const target = connectionCounts.get(rel.targetId);
            if (source)
                source.outgoing++;
            if (target)
                target.incoming++;
        });
        // Detect hubs (nodes with high number of connections)
        const hubThreshold = Math.max(5, domains.length * 0.2); // 20% of domains or at least 5
        connectionCounts.forEach((counts, domainId) => {
            const totalConnections = counts.incoming + counts.outgoing;
            if (totalConnections >= hubThreshold) {
                patterns.push({
                    id: `hub-${domainId}`,
                    name: 'Hub Pattern',
                    type: 'hub',
                    description: `Domain has high connectivity (${totalConnections} connections)`,
                    confidence: Math.min(0.9, totalConnections / (domains.length * 0.5)),
                    affected_domains: [domainId]
                });
            }
        });
        return patterns;
    }
    detectUnstableDependencies(domains, relationships) {
        const patterns = [];
        const dependencyMap = new Map();
        // Build dependency map
        relationships.forEach(rel => {
            if (!dependencyMap.has(rel.sourceId)) {
                dependencyMap.set(rel.sourceId, new Set());
            }
            dependencyMap.get(rel.sourceId).add(rel.targetId);
        });
        // Analyze stability
        domains.forEach(domain => {
            const dependencies = dependencyMap.get(domain.id);
            if (!dependencies)
                return;
            const dependencyDomains = Array.from(dependencies)
                .map(id => domains.find(d => d.id === id))
                .filter((d) => d !== undefined);
            const avgDependencyStability = dependencyDomains.reduce((sum, d) => sum + d.attributes.stability, 0) / dependencyDomains.length;
            if (avgDependencyStability < 0.7) { // Threshold for unstable dependencies
                patterns.push({
                    id: `unstable-${domain.id}`,
                    name: 'Unstable Dependencies',
                    type: 'unstable_dependencies',
                    description: `Domain depends on unstable components (avg stability: ${avgDependencyStability.toFixed(2)})`,
                    confidence: 0.8,
                    affected_domains: [domain.id, ...dependencyDomains.map(d => d.id)]
                });
            }
        });
        return patterns;
    }
    findCycles(relationships) {
        const adjacencyList = new Map();
        const cycles = [];
        const visited = new Set();
        const recursionStack = new Set();
        // Build adjacency list
        relationships.forEach(rel => {
            if (!adjacencyList.has(rel.sourceId)) {
                adjacencyList.set(rel.sourceId, []);
            }
            adjacencyList.get(rel.sourceId).push(rel.targetId);
        });
        function dfs(node, path = []) {
            visited.add(node);
            recursionStack.add(node);
            path.push(node);
            const neighbors = adjacencyList.get(node) || [];
            for (const neighbor of neighbors) {
                if (!visited.has(neighbor)) {
                    dfs(neighbor, [...path]);
                }
                else if (recursionStack.has(neighbor)) {
                    // Found a cycle
                    const cycleStart = path.indexOf(neighbor);
                    cycles.push(path.slice(cycleStart));
                }
            }
            recursionStack.delete(node);
            path.pop();
        }
        // Start DFS from each unvisited node
        Array.from(adjacencyList.keys()).forEach(node => {
            if (!visited.has(node)) {
                dfs(node);
            }
        });
        return cycles;
    }
}
exports.DomainPatternAnalyzer = DomainPatternAnalyzer;
exports.domainPatternAnalyzer = DomainPatternAnalyzer.getInstance();
