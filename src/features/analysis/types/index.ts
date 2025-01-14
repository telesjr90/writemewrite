/**
 * Analysis state interface
 */
export interface AnalysisState {
  results: AnalysisResult | null;
  loading: boolean;
  error: Error | null;
  selectedId: string | null;
  filters: AnalysisFilters;
}

/**
 * Analysis filters interface
 */
export interface AnalysisFilters {
  type: AnalysisType[];
  status: AnalysisStatus[];
  dateRange: DateRange;
}

/**
 * Date range interface
 */
export interface DateRange {
  start: string;
  end: string;
}

/**
 * Analysis type enum
 */
export enum AnalysisType {
  Character = 'character',
  Theme = 'theme',
  Text = 'text',
  Narrative = 'narrative',
  Dramatica = 'dramatica',
}

/**
 * Analysis status enum
 */
export enum AnalysisStatus {
  Pending = 'pending',
  InProgress = 'in_progress',
  Completed = 'completed',
  Failed = 'failed',
}

/**
 * Base analysis result interface
 */
export interface AnalysisResult {
  id: string;
  type: AnalysisType;
  status: AnalysisStatus;
  createdAt: string;
  updatedAt: string;
  metadata: Record<string, unknown>;
}

/**
 * Character analysis result interface
 */
export interface CharacterAnalysisResult extends AnalysisResult {
  type: AnalysisType.Character;
  characters: Character[];
  relationships: Relationship[];
  arcs: CharacterArc[];
}

/**
 * Character interface
 */
export interface Character {
  id: string;
  name: string;
  role: string;
  traits: string[];
  goals: string[];
  conflicts: string[];
  background: string;
}

/**
 * Relationship interface
 */
export interface Relationship {
  id: string;
  source: string;
  target: string;
  type: string;
  strength: number;
  dynamics: string[];
}

/**
 * Character arc interface
 */
export interface CharacterArc {
  characterId: string;
  points: ArcPoint[];
  type: string;
}

/**
 * Arc point interface
 */
export interface ArcPoint {
  chapter: number;
  value: number;
  event: string;
}

/**
 * Theme analysis result interface
 */
export interface ThemeAnalysisResult extends AnalysisResult {
  type: AnalysisType.Theme;
  themes: Theme[];
  motifs: Motif[];
  symbolism: Symbol[];
}

/**
 * Theme interface
 */
export interface Theme {
  id: string;
  name: string;
  description: string;
  occurrences: ThemeOccurrence[];
}

/**
 * Theme occurrence interface
 */
export interface ThemeOccurrence {
  chapter: number;
  context: string;
  strength: number;
}

/**
 * Motif interface
 */
export interface Motif {
  id: string;
  name: string;
  occurrences: number;
  contexts: string[];
}

/**
 * Symbol interface
 */
export interface Symbol {
  id: string;
  name: string;
  meaning: string;
  contexts: string[];
}

/**
 * Text analysis result interface
 */
export interface TextAnalysisResult extends AnalysisResult {
  type: AnalysisType.Text;
  metrics: TextMetrics;
  sentiment: SentimentAnalysis;
  style: StyleAnalysis;
}

/**
 * Text metrics interface
 */
export interface TextMetrics {
  wordCount: number;
  sentenceCount: number;
  paragraphCount: number;
  readabilityScore: number;
  averageWordLength: number;
  averageSentenceLength: number;
}

/**
 * Sentiment analysis interface
 */
export interface SentimentAnalysis {
  overall: number;
  byChapter: ChapterSentiment[];
}

/**
 * Chapter sentiment interface
 */
export interface ChapterSentiment {
  chapter: number;
  sentiment: number;
  emotions: Record<string, number>;
}

/**
 * Style analysis interface
 */
export interface StyleAnalysis {
  tone: string;
  voice: string;
  pacing: number;
  clarity: number;
  consistency: number;
}
