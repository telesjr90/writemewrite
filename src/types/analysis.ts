import { TextAnalysisMetrics } from './text-analysis';

// Core Analysis Types
export enum AnalysisStatus {
  IDLE = 'idle',
  ANALYZING = 'analyzing',
  COMPLETE = 'complete',
  ERROR = 'error'
}

export type AnalysisStage = 'initial' | 'standard' | 'deep';
export type AnalysisPriority = 'high' | 'medium' | 'low';

export interface AnalysisFeature {
  id: string;
  name: string;
  stage: AnalysisStage;
  priority: AnalysisPriority;
  timeout: number;
  dependencies?: string[];
}

export interface StageTimeouts {
  initial: number;
  standard: number;
  deep: number;
}

// Analysis Results
export interface BaseAnalysisResult {
  id: string;
  type: string;
  status: AnalysisStatus;
  createdAt: string;
  updatedAt: string;
}

export interface AnalysisResult extends BaseAnalysisResult {
  metrics: TextAnalysisMetrics;
  story: {
    structure: StoryStructure[];
    themes: Theme[];
    characters: Character[];
  };
  connections: {
    relationships: CharacterRelationship[];
    arcs: CharacterArc[];
  };
  style: StyleAnalysis;
}

// Story Structure Types
export interface StoryStructure {
  id: string;
  title: string;
  acts: Act[];
  createdAt: string;
}

export interface Act {
  name: string;
  scenes: Scene[];
}

export interface Scene {
  name: string;
  description: string;
  characters: string[];
  tension: number;
  wordCount: number;
}

// Character Types
export interface Character {
  id: string;
  name: string;
  role: string;
  traits: string[];
  relationships: CharacterRelationship[];
  arc: CharacterArc;
}

export interface CharacterRelationship {
  characterId: string;
  type: string;
  strength: number;
}

export interface CharacterArc {
  startingState: string;
  endingState: string;
  progression: ArcProgression[];
}

export interface ArcProgression {
  chapter: number;
  state: string;
}

// Theme Types
export interface Theme {
  id: string;
  name: string;
  description: string;
  strength: number;
  occurrences: ThemeOccurrence[];
  relatedThemes: RelatedTheme[];
}

export interface ThemeOccurrence {
  chapter: number;
  strength: number;
}

export interface RelatedTheme {
  themeId: string;
  relationship: string;
  strength: number;
}

// Style Analysis
export interface StyleAnalysis {
  tone: string;
  voice: string;
  pacing: number;
  readability: {
    score: number;
    level: string;
    suggestions: string[];
  };
  sentiment: {
    overall: number;
    variations: Array<{
      section: string;
      score: number;
    }>;
  };
}

// Analysis Progress
export interface AnalysisProgress {
  stage: AnalysisStage;
  progress: number;
  status: AnalysisStatus;
  currentFeature?: string;
  error?: string;
}

// Analysis State Management
export interface AnalysisState {
  currentAnalysis: AnalysisProgress | null;
  queue: AnalysisProgress[];
  history: AnalysisProgress[];
}
