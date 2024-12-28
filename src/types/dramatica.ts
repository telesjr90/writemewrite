export type DramaticaDomain = 'Universe' | 'Physics' | 'Psychology' | 'Mind';

// Unified ThroughlineType
export type ThroughlineType = 
    | 'overall' 
    | 'main_character' 
    | 'impact_character' 
    | 'relationship';

export interface ThroughlineAnalysis {
    domain: DramaticaDomain;
    concern: string;
    issue: string;
    problem: string;
    solution: string;
    symptoms: string[];
    response: string[];
    confidence: number;
}

// Unified StoryPoint with discriminated union
export type StoryPoint = {
    id: string;
    description: string;
    dramaticValue: number;
    throughlineConnection?: ThroughlineType;
} & (
    | { type: 'signpost' | 'journey'; act: 1 | 2 | 3 | 4; domain: DramaticaDomain; dramaticaElements: string[] }
    | { type: 'act' | 'scene' | 'beat' }
);

export type DramaticaQuad = 'Universe' | 'Mind' | 'Physics' | 'Psychology';

export interface DramaticaElement {
  name: string;
  quad: DramaticaQuad;
  type: 'dynamic' | 'static';
  opposite?: string;
  companion?: string;
}

export interface DramaticaThroughline {
  quad: DramaticaQuad;
  domain: string;
  concern: string;
  issue: string;
  problem: string;
  solution: string;
  progression: Array<{
    phase: string;
    signpost: string;
    value: number;
  }>;
} 

// Add new types and interfaces
export interface DramaticaAnalysis {
    throughlines: Throughlines;
    structure: StoryStructure;
    elements: NarrativeElements;
    metadata: AnalysisMetadata;
}

// Add new interfaces
export interface StoryStructure {
    acts: Act[];
    progression: ProgressionAnalysis;
    dynamics: StoryDynamics;
    confidence: number;
}

export interface AnalysisMetadata {
    version: string;
    timestamp: string;
    processingTime: number;
}

export interface NarrativeElements {
    themes: Theme[];
    conflicts: Conflict[];
    resolutions: Resolution[];
}

export interface Theme {
    name: string;
    variations: string[];
    strength: number;
}

export interface Conflict {
    type: string;
    description: string;
    intensity: number;
}

export interface Resolution {
    conflictId: string;
    outcome: string;
    satisfaction: number;
} 

export interface Throughline {
    type: string;
    concern: string;
    issue: string;
    problem: string;
    solution: string;
}

export interface DramaticaQuad {
    // ... quad implementation
} 