"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CognitiveAnalyzer = void 0;
class CognitiveAnalyzer {
    constructor() {
        this.patterns = [
            {
                id: 'anchoring',
                name: 'Anchoring Bias',
                description: 'Over-reliance on first piece of information'
            },
            {
                id: 'availability',
                name: 'Availability Heuristic',
                description: 'Overestimating probability based on memorable examples'
            },
            {
                id: 'confirmation',
                name: 'Confirmation Bias',
                description: 'Seeking information that confirms existing beliefs'
            }
        ];
    }
    async analyzeCognitiveProcess(nodes) {
        const thoughtProcesses = await this.extractThoughtProcesses(nodes);
        const biases = await this.detectCognitiveBiases(thoughtProcesses);
        const metrics = this.calculateCognitiveMetrics(thoughtProcesses);
        return {
            thoughtProcesses,
            biases,
            metrics,
            timestamp: new Date().toISOString()
        };
    }
    async extractThoughtProcesses(nodes) {
        const processes = [];
        for (const node of nodes) {
            const connections = this.analyzeConnections(node, nodes);
            const reasoning = await this.analyzeReasoning(node);
            processes.push({
                id: node.id,
                sourceBeliefId: node.id,
                type: this.determineProcessType(reasoning),
                strength: node.strength,
                connections,
                reasoning
            });
        }
        return processes;
    }
    analyzeConnections(node, allNodes) {
        return node.connections.map(connectionId => {
            const connectedNode = allNodes.find(n => n.id === connectionId);
            return {
                targetId: connectionId,
                strength: this.calculateConnectionStrength(node, connectedNode),
                type: this.determineConnectionType(node, connectedNode)
            };
        });
    }
    async detectCognitiveBiases(processes) {
        const detectedBiases = [];
        // Detect Anchoring Bias
        if (this.detectAnchoringBias(processes)) {
            detectedBiases.push({
                ...this.patterns.find(p => p.id === 'anchoring'),
                confidence: 0.8
            });
        }
        // Detect Availability Heuristic
        if (this.detectAvailabilityBias(processes)) {
            detectedBiases.push({
                ...this.patterns.find(p => p.id === 'availability'),
                confidence: 0.7
            });
        }
        // Detect Confirmation Bias
        if (this.detectConfirmationBias(processes)) {
            detectedBiases.push({
                ...this.patterns.find(p => p.id === 'confirmation'),
                confidence: 0.9
            });
        }
        return detectedBiases;
    }
    calculateCognitiveMetrics(processes) {
        return {
            flexibility: this.calculateFlexibility(processes),
            consistency: this.calculateConsistency(processes),
            complexity: this.calculateComplexity(processes),
            resilience: this.calculateResilience(processes)
        };
    }
    async analyzeReasoning(node) {
        // Implement reasoning analysis logic
        return {
            type: 'deductive',
            confidence: node.strength,
            evidence: [],
            assumptions: []
        };
    }
    determineProcessType(reasoning) {
        // Implement process type determination logic
        return 'deductive';
    }
    calculateConnectionStrength(node1, node2) {
        if (!node1 || !node2)
            return 0;
        return (node1.strength + node2.strength) / 2;
    }
    determineConnectionType(node1, node2) {
        if (!node1 || !node2)
            return 'unknown';
        return node1.type === node2.type ? 'reinforcing' : 'challenging';
    }
    detectAnchoringBias(processes) {
        // Implement anchoring bias detection logic
        return processes.some(p => p.strength > 0.8);
    }
    detectAvailabilityBias(processes) {
        // Implement availability bias detection logic
        return processes.some(p => p.connections.length > 3);
    }
    detectConfirmationBias(processes) {
        // Implement confirmation bias detection logic
        return processes.some(p => p.connections.filter(c => c.type === 'reinforcing').length > 2);
    }
    calculateFlexibility(processes) {
        // Implement flexibility calculation
        return Math.min(1, processes.reduce((sum, p) => sum + p.connections.filter(c => c.type === 'challenging').length, 0) / processes.length);
    }
    calculateConsistency(processes) {
        // Implement consistency calculation
        return processes.reduce((sum, p) => sum + p.strength, 0) / processes.length;
    }
    calculateComplexity(processes) {
        // Implement complexity calculation
        return Math.min(1, processes.reduce((sum, p) => sum + p.connections.length, 0) / (processes.length * 5));
    }
    calculateResilience(processes) {
        // Implement resilience calculation
        return Math.min(1, processes.reduce((sum, p) => sum + (p.strength * p.connections.length), 0) / (processes.length * 10));
    }
}
exports.CognitiveAnalyzer = CognitiveAnalyzer;
