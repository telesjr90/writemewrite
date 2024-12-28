import { BeliefNode, CognitiveAnalysis, CognitivePattern, ThoughtProcess } from '../types/cognitive';

export class CognitiveAnalyzer {
  private patterns: CognitivePattern[] = [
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

  async analyzeCognitiveProcess(nodes: BeliefNode[]): Promise<CognitiveAnalysis> {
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

  private async extractThoughtProcesses(nodes: BeliefNode[]): Promise<ThoughtProcess[]> {
    const processes: ThoughtProcess[] = [];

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

  private analyzeConnections(node: BeliefNode, allNodes: BeliefNode[]) {
    return node.connections.map(connectionId => {
      const connectedNode = allNodes.find(n => n.id === connectionId);
      return {
        targetId: connectionId,
        strength: this.calculateConnectionStrength(node, connectedNode),
        type: this.determineConnectionType(node, connectedNode)
      };
    });
  }

  private async detectCognitiveBiases(processes: ThoughtProcess[]): Promise<CognitivePattern[]> {
    const detectedBiases: CognitivePattern[] = [];

    // Detect Anchoring Bias
    if (this.detectAnchoringBias(processes)) {
      detectedBiases.push({
        ...this.patterns.find(p => p.id === 'anchoring')!,
        confidence: 0.8
      });
    }

    // Detect Availability Heuristic
    if (this.detectAvailabilityBias(processes)) {
      detectedBiases.push({
        ...this.patterns.find(p => p.id === 'availability')!,
        confidence: 0.7
      });
    }

    // Detect Confirmation Bias
    if (this.detectConfirmationBias(processes)) {
      detectedBiases.push({
        ...this.patterns.find(p => p.id === 'confirmation')!,
        confidence: 0.9
      });
    }

    return detectedBiases;
  }

  private calculateCognitiveMetrics(processes: ThoughtProcess[]) {
    return {
      flexibility: this.calculateFlexibility(processes),
      consistency: this.calculateConsistency(processes),
      complexity: this.calculateComplexity(processes),
      resilience: this.calculateResilience(processes)
    };
  }

  private async analyzeReasoning(node: BeliefNode) {
    // Implement reasoning analysis logic
    return {
      type: 'deductive',
      confidence: node.strength,
      evidence: [],
      assumptions: []
    };
  }

  private determineProcessType(reasoning: any): string {
    // Implement process type determination logic
    return 'deductive';
  }

  private calculateConnectionStrength(node1?: BeliefNode, node2?: BeliefNode): number {
    if (!node1 || !node2) return 0;
    return (node1.strength + node2.strength) / 2;
  }

  private determineConnectionType(node1?: BeliefNode, node2?: BeliefNode): string {
    if (!node1 || !node2) return 'unknown';
    return node1.type === node2.type ? 'reinforcing' : 'challenging';
  }

  private detectAnchoringBias(processes: ThoughtProcess[]): boolean {
    // Implement anchoring bias detection logic
    return processes.some(p => p.strength > 0.8);
  }

  private detectAvailabilityBias(processes: ThoughtProcess[]): boolean {
    // Implement availability bias detection logic
    return processes.some(p => p.connections.length > 3);
  }

  private detectConfirmationBias(processes: ThoughtProcess[]): boolean {
    // Implement confirmation bias detection logic
    return processes.some(p => 
      p.connections.filter(c => c.type === 'reinforcing').length > 2
    );
  }

  private calculateFlexibility(processes: ThoughtProcess[]): number {
    // Implement flexibility calculation
    return Math.min(1, processes.reduce((sum, p) => 
      sum + p.connections.filter(c => c.type === 'challenging').length, 0) / processes.length);
  }

  private calculateConsistency(processes: ThoughtProcess[]): number {
    // Implement consistency calculation
    return processes.reduce((sum, p) => sum + p.strength, 0) / processes.length;
  }

  private calculateComplexity(processes: ThoughtProcess[]): number {
    // Implement complexity calculation
    return Math.min(1, processes.reduce((sum, p) => sum + p.connections.length, 0) / (processes.length * 5));
  }

  private calculateResilience(processes: ThoughtProcess[]): number {
    // Implement resilience calculation
    return Math.min(1, processes.reduce((sum, p) => 
      sum + (p.strength * p.connections.length), 0) / (processes.length * 10));
  }
} 