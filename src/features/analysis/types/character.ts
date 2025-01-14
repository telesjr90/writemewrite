export interface Character {
  id: string;
  name: string;
  type: string;
  importance: string;
  traits: CharacterTrait[];
  relationships: CharacterRelationship[];
  trends?: Record<string, number>;
}

export interface CharacterTrait {
  id: string;
  name: string;
  category: string;
  value: number;
  strength: number;
  evidence: string[];
  description?: string;
}

export interface CharacterMetric {
  id: string;
  name: string;
  category: string;
  value: number;
  description?: string;
  details?: {
    source: string;
    context: string;
    confidence: number;
  };
}

export interface CharacterRelationship {
  id: string;
  targetId: string;
  type: string;
  strength: number;
  dynamics: string[];
  interactions: number;
  sentiment: number;
}

export interface CharacterArc {
  id: string;
  characterId: string;
  type: string;
  stages: ArcStage[];
  metrics: {
    complexity: number;
    consistency: number;
    impact: number;
  };
}

export interface ArcStage {
  id: string;
  name: string;
  description: string;
  position: number;
  events: string[];
  impact: number;
}
