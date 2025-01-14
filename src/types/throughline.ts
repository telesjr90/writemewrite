// Legacy types for backward compatibility
export type ThroughlineType =
  | 'overall'
  | 'main'
  | 'impact'
  | 'relationship'
  | 'internal';

export interface ThroughlinePoint {
  id: string;
  title: string;
  description: string;
  position: number; // 0-1 representing progress through the story
  type: ThroughlineType;
  connections: string[]; // IDs of connected points
  characters: string[]; // Character IDs involved
}

export interface Throughline {
  id: string;
  type: ThroughlineType;
  title: string;
  description: string;
  points: ThroughlinePoint[];
  characters: string[]; // Character IDs involved
}

// New enhanced types for the visualization system
export interface StoryPoint {
  id: string;
  title: string;
  description: string;
  timestamp: number;
  characters: string[]; // Character IDs
  location?: string;
  type: 'scene' | 'event' | 'milestone';
  emotionalTone: EmotionalTone;
  themes: ThemeReference[];
  conflicts: ConflictReference[];
}

export interface EmotionalTone {
  primary: Emotion;
  secondary?: Emotion;
  intensity: number; // 0-1 scale
  valence: number; // -1 to 1 scale (negative to positive)
  arousal: number; // 0-1 scale (calm to excited)
}

export interface Emotion {
  name: string;
  category: EmotionCategory;
  value: number; // 0-1 scale
}

export enum EmotionCategory {
  Joy = 'joy',
  Sadness = 'sadness',
  Anger = 'anger',
  Fear = 'fear',
  Surprise = 'surprise',
  Disgust = 'disgust',
  Trust = 'trust',
  Anticipation = 'anticipation',
}

export interface Theme {
  id: string;
  name: string;
  description: string;
  parentId?: string; // For hierarchical themes
  strength: number; // 0-1 scale
  occurrences: ThemeOccurrence[];
  relatedThemes: ThemeRelation[];
  development: ThemeDevelopment;
}

export interface ThemeOccurrence {
  storyPointId: string;
  strength: number;
  context: string;
  characters: string[]; // Character IDs involved
}

export interface ThemeRelation {
  targetThemeId: string;
  type: 'supports' | 'conflicts' | 'parallels';
  strength: number;
}

export interface ThemeDevelopment {
  progression: ThemeProgressionPoint[];
  resolution?: string;
  impact: number; // -1 to 1 scale
}

export interface ThemeProgressionPoint {
  storyPointId: string;
  value: number;
  description: string;
}

export interface ThemeReference {
  themeId: string;
  strength: number;
  context: string;
}

export interface Conflict {
  id: string;
  type: ConflictType;
  description: string;
  parties: string[]; // Character IDs
  stakes: string;
  intensity: number;
  resolution?: ConflictResolution;
  relatedThemes: string[]; // Theme IDs
}

export enum ConflictType {
  Internal = 'internal',
  Interpersonal = 'interpersonal',
  Societal = 'societal',
  Environmental = 'environmental',
}

export interface ConflictResolution {
  storyPointId: string;
  description: string;
  outcome: 'resolved' | 'unresolved' | 'transformed';
  impact: number; // -1 to 1 scale
}

export interface ConflictReference {
  conflictId: string;
  intensity: number;
  development: string;
}

export interface NarrativeArc {
  id: string;
  title: string;
  description: string;
  type: ArcType;
  storyPoints: StoryPoint[];
  characters: string[]; // Character IDs
  themes: Theme[];
  conflicts: Conflict[];
  emotionalProgression: EmotionalProgressionPoint[];
  subplots: SubplotReference[];
}

export enum ArcType {
  MainPlot = 'main_plot',
  CharacterArc = 'character_arc',
  Subplot = 'subplot',
  ThematicArc = 'thematic_arc',
}

export interface EmotionalProgressionPoint {
  storyPointId: string;
  emotion: EmotionalTone;
  characters: Map<string, EmotionalTone>; // Character ID -> EmotionalTone
}

export interface SubplotReference {
  arcId: string;
  type: 'parallel' | 'intersecting' | 'nested';
  connectionPoints: string[]; // StoryPoint IDs
}

export interface ThroughlineAnalysis {
  arcs: NarrativeArc[];
  globalThemes: Theme[];
  plotAnalysis?: PlotAnalysis;
  symbolismAnalysis?: SymbolismAnalysis;
  narrativeVoice?: NarrativeVoiceAnalysis;
  version: string;
  lastUpdated: number;
  metadata?: Map<string, any>;
}

export interface VisualizationOptions {
  timelineLayout: 'linear' | 'branching' | 'circular';
  showEmotionalArcs: boolean;
  showThemeOverlays: boolean;
  showCharacterPaths: boolean;
  showConflicts: boolean;
  detailLevel: 'high' | 'medium' | 'low';
  colorScheme: 'default' | 'high-contrast' | 'print';
}

export interface TimelineLayout {
  nodes: TimelineNode[];
  edges: TimelineEdge[];
  lanes: TimelineLane[];
}

export interface TimelineNode {
  id: string;
  x: number;
  y: number;
  type: 'story_point' | 'milestone' | 'branch_point';
  data: StoryPoint | null;
  visual: {
    size: number;
    color: string;
    icon?: string;
    label: string;
  };
}

export interface TimelineEdge {
  id: string;
  source: string;
  target: string;
  type: 'main' | 'subplot' | 'influence';
  data: {
    strength: number;
    direction: 'forward' | 'backward' | 'bidirectional';
  };
  visual: {
    width: number;
    color: string;
    pattern?: 'solid' | 'dashed' | 'dotted';
  };
}

export interface TimelineLane {
  id: string;
  type: 'character' | 'theme' | 'subplot';
  label: string;
  height: number;
  nodes: string[]; // Node IDs
}

export interface AnalysisUpdate {
  type: 'add' | 'update' | 'delete';
  target: 'arc' | 'theme' | 'conflict' | 'story_point';
  id: string;
  data: any;
  timestamp: number;
}

export interface DialogueSegment {
  id: string;
  text: string;
  context: string;
  speaker?: string;
  startChar: number;
  endChar: number;
}

export interface SpeechPattern {
  character: string;
  averageWordCount: number;
  averageSentenceLength: number;
  questionFrequency: number;
  exclamationFrequency: number;
  emotions: string[];
}

export enum ArcType {
  Flat = 'flat',
  PositiveGrowth = 'positive_growth',
  NegativeGrowth = 'negative_growth',
  PositiveTransformation = 'positive_transformation',
  NegativeTransformation = 'negative_transformation',
}

export interface CharacterArc {
  appearances: number[];
  emotionalProgression: Array<{
    index: number;
    emotion: EmotionalTone;
  }>;
  developmentPoints: Array<{
    index: number;
    description: string;
    verb: string;
  }>;
  arcType: ArcType;
}

export interface RelatedTheme {
  id: string;
  name: string;
  strength: number;
}

export interface ThemeDevelopment {
  progression: Array<{
    storyPointId: string;
    value: number;
    description: string;
    relatedConcepts: string[];
  }>;
  impact: number;
  variations: string[];
}

export interface Theme {
  id: string;
  name: string;
  description: string;
  strength: number;
  parentId?: string;
  occurrences: ThemeOccurrence[];
  relatedThemes: RelatedTheme[];
  development: ThemeDevelopment;
}

export enum ConflictType {
  Internal = 'internal',
  Interpersonal = 'interpersonal',
  Societal = 'societal',
  Environmental = 'environmental',
}

export interface Conflict {
  id: string;
  type: ConflictType;
  description: string;
  parties: string[];
  stakes: string;
  intensity: number;
  relatedThemes: string[];
}

export interface StoryPoint {
  id: string;
  title: string;
  description: string;
  timestamp: number;
  type: 'scene' | 'event' | 'decision';
  characters: string[];
  emotionalTone: EmotionalTone;
  themes: string[];
  conflicts: string[];
  dialogue?: DialogueSegment[];
}

export interface EmotionalProgression {
  storyPointId: string;
  emotion: EmotionalTone;
  characters: Map<string, EmotionalTone>;
}

export type ArcType = 'main_plot' | 'subplot' | 'character_arc' | 'theme_arc';

export interface NarrativeArc {
  id: string;
  title: string;
  description: string;
  type: ArcType;
  storyPoints: StoryPoint[];
  characters: string[];
  themes: Theme[];
  conflicts: Conflict[];
  emotionalProgression: EmotionalProgression[];
  characterArcs: Record<string, CharacterArc>;
  dialoguePatterns: SpeechPattern[];
  characterInteractions: Array<{
    characters: string[];
    intensity: number;
  }>;
  plotStructure?: PlotStructure;
  subplots: SubplotReference[];
}

export enum PlotPointType {
  Setup = 'setup',
  Conflict = 'conflict',
  RisingAction = 'rising_action',
  Climax = 'climax',
  FallingAction = 'falling_action',
  Resolution = 'resolution',
}

export interface PlotPoint {
  index: number;
  text: string;
  type?: PlotPointType;
  causalConnection: boolean;
  emotionalIntensity: number;
  entities: Array<{
    text: string;
    label: string;
  }>;
}

export interface StoryGraphNode extends PlotPoint {
  id: number;
}

export interface StoryGraphEdge {
  source: number;
  target: number;
  weight: number;
  type: 'causal' | 'character_continuity';
  sharedEntities?: string[];
}

export interface StoryGraph {
  nodes: StoryGraphNode[];
  edges: StoryGraphEdge[];
}

export interface Foreshadowing {
  setupIndex: number;
  payoffIndex: number;
  setupText: string;
  payoffText: string;
  similarity: number;
  sharedEntities: string[];
  emotionalContrast: number;
  confidence: number;
}

export interface Act {
  index: number;
  startIndex: number;
  endIndex: number;
  type: PlotPointType | 'undefined';
  plotPoints: number[];
  emotionalIntensity: number;
}

export interface TurningPoint {
  index: number;
  text: string;
  type?: PlotPointType;
  emotionalShift: number;
  significance: number;
}

export interface Subplot {
  id: number;
  characters: string[];
  plotPoints: number[];
  mainCharacter: string;
}

export interface Pacing {
  overallPace: number;
  variance: number;
  peaks: number[];
  lulls: number[];
  rhythm: {
    regularity: number;
    acceleration: number;
    patternLength: number;
  };
}

export interface PlotStructure {
  acts: Act[];
  turningPoints: TurningPoint[];
  subplots: Subplot[];
  pacing: Pacing;
}

export interface PlotAnalysis {
  plotPoints: PlotPoint[];
  storyGraph: StoryGraph;
  foreshadowing: Foreshadowing[];
  structure: PlotStructure;
}

export enum SymbolCategory {
  Nature = 'nature',
  Color = 'color',
  Animals = 'animals',
  Objects = 'objects',
  Weather = 'weather',
  Time = 'time',
}

export interface Symbol {
  symbol: string;
  category: SymbolCategory;
  occurrences: Array<{
    text: string;
    context: string;
    similarWords: Array<{
      word: string;
      similarity: number;
    }>;
    sentiment: number;
    entities: Array<{
      text: string;
      label: string;
    }>;
  }>;
  frequency: number;
  avgSentiment: number;
}

export interface Motif {
  symbols: string[];
  category: SymbolCategory;
  occurrences: Array<{
    text: string;
    context: string;
    sentiment: number;
    entities: Array<{
      text: string;
      label: string;
    }>;
  }>;
  frequency: number;
  patternType:
    | 'ascending'
    | 'descending'
    | 'climactic'
    | 'constant'
    | 'complex'
    | 'undefined';
  thematicSignificance: number;
}

export interface SymbolNetwork {
  nodes: Array<{
    id: string;
    category: SymbolCategory;
    frequency: number;
  }>;
  edges: Array<{
    source: string;
    target: string;
    weight: number;
    type: 'cooccurrence' | 'sentiment';
  }>;
}

export interface ThematicConnection {
  symbol: string;
  category: SymbolCategory;
  themeConnections: Array<{
    theme: string;
    overlapCount: number;
    sentimentCorrelation: number;
    sharedContexts: Array<{
      symbolContext: string;
      themeContext: string;
    }>;
  }>;
}

export interface SymbolismAnalysis {
  symbols: Symbol[];
  motifs: Motif[];
  symbolNetworks: SymbolNetwork;
  thematicConnections: ThematicConnection[];
}

export enum NarrativeVoiceType {
  FirstPerson = 'first_person',
  SecondPerson = 'second_person',
  ThirdPerson = 'third_person',
  Omniscient = 'omniscient',
  Limited = 'limited',
  Undefined = 'undefined',
}

export interface VoiceTypeAnalysis {
  primary: NarrativeVoiceType;
  confidence: number;
  markers: Record<NarrativeVoiceType, number>;
  proportions: Record<NarrativeVoiceType, number>;
}

export interface PerspectiveShift {
  fromVoice: NarrativeVoiceType;
  toVoice: NarrativeVoiceType;
  position: number;
  context: string;
  previousContext: string;
  confidence: number;
}

export interface StyleMetrics {
  frequency: number;
  markers: Record<string, number>;
  examples: string[];
}

export interface NarrativeDistance {
  averageDistance: number;
  variance: number;
  closestSegments: Array<{
    text: string;
    distanceScore: number;
    factors: {
      temporalMarkers: boolean;
      spatialMarkers: boolean;
      emotionalLanguage: boolean;
      directAddress: boolean;
      internalThoughts: boolean;
    };
  }>;
  mostDistantSegments: Array<{
    text: string;
    distanceScore: number;
    factors: {
      temporalMarkers: boolean;
      spatialMarkers: boolean;
      emotionalLanguage: boolean;
      directAddress: boolean;
      internalThoughts: boolean;
    };
  }>;
}

export interface NarrativeReliability {
  markers: {
    contradictions: Array<{
      first: string;
      second: string;
    }>;
    uncertainty: string[];
    subjectivity: string[];
    bias: string[];
  };
  overallScore: number;
}

export interface NarrativeVoiceAnalysis {
  voiceType: VoiceTypeAnalysis;
  perspectiveShifts: PerspectiveShift[];
  stylisticFeatures: Record<string, StyleMetrics>;
  narrativeDistance: NarrativeDistance;
  reliability: NarrativeReliability;
}
