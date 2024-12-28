export interface CharacterTrait {
    name: string;
    confidence: number;
    evidence: Array<{
        text: string;
        position: number;
    }>;
}

export interface Relationship {
    character1: string;
    character2: string;
    type: string;
    strength: number;
    dynamics: Array<{
        type: string;
        description: string;
        evidence: string;
    }>;
}

export interface EmotionArc {
    emotion: string;
    intensity: number;
    startPosition: number;
    endPosition: number;
    context: string;
    modifiers: string[];
}

export interface DetectedCharacter {
    name: string;
    occurrences: string[];
    type?: string;
    traits?: string[];
    relationships?: Map<string, string>;
    emotionalArcs?: Array<{
        type: string;
        strength: number;
    }>;
}

export interface EmotionAnalysis {
    dominantEmotions: Array<{
        emotion: string;
        intensity: number;
        context: string;
        position: number;
        modifiers: string[];
    }>;
    emotionalRange: {
        min: number;
        max: number;
        average: number;
    };
    patterns: Array<{
        emotion: string;
        frequency: number;
        contexts: string[];
        averageIntensity: number;
    }>;
    emotionalIntensity: number;
}

export interface TensionPoint {
    position: number;
    level: number;
    cause: string;
    resolution?: string;
    context: string;
}

export interface SceneContext {
    characters: string[];
    location: string;
    timeframe: string;
    emotionalTone: string;
}

export interface SceneStructure {
    start: number;
    end: number;
    content: string;
}

export interface AnalyzedScene {
    index: number;
    content: string;
    startPosition: number;
    endPosition: number;
    wordCount: number;
    tensionPoints: TensionPoint[];
    pacing: number;
    dominantEmotion: string;
    emotionalIntensity: number;
    context: SceneContext;
}

export interface SceneAnalysis {
    sceneCount: number;
    scenes: AnalyzedScene[];
    averageSceneLength: number;
    pacingVariability: number;
    tensionArc: TensionPoint[];
    emotionalProgression: Array<{
        position: number;
        emotion: string;
        intensity: number;
    }>;
}

export interface ThemePattern {
    name: string;
    patterns: RegExp[];
    relatedThemes: string[];
    category: string;
    contextModifiers?: RegExp[];
}

export interface Theme {
    name: string;
    strength: number;
    confidence: number;
    category: string;
    references: string[];
    occurrences: Array<{
        text: string;
        position: number;
        context: string;
    }>;
    development: Array<{
        position: number;
        strength: number;
        context: string;
    }>;
    relatedThemes: string[];
}

export interface ThemeAnalysis {
    themes: Theme[];
    themeCount: number;
    dominantThemes: string[];
    themeConnections: Map<string, string[]>;
    themeDevelopment: Map<string, Array<{
        position: number;
        strength: number;
    }>>;
    themeCategories: { [key: string]: string[] };
    themeClusters: Array<{
        themes: string[];
        strength: number;
        context: string;
    }>;
    themePatterns: Array<{
        type: string;
        themes: string[];
        evidence: string;
    }>;
}

export interface TextAnalysis {
    characters: DetectedCharacter[];
    themes: Theme[];
    relationships: Map<string, any>;
    metadata: {
        processedLength: number;
        chunkCount: number;
        processingTime: number;
        timestamp: number;
        version: string;
    };
}

export interface AnalysisChunk {
    text: string;
    startIndex: number;
    options: AnalysisOptions;
}

export interface AnalysisOptions {
    chunkSize?: number;
    includeTraits?: boolean;
    includeRelationships?: boolean;
    sensitivity?: number;
    contextWindow?: number;
}

export interface AnalysisProgress {
    processed: number;
    total: number;
    status: 'idle' | 'processing' | 'complete' | 'error';
}

export interface CharacterNode {
    id: string;
    name: string;
    mentions: number;
    firstMention: number;
    confidence: number;
}

export interface RelationshipDynamics {
    current: Array<{
        type: string;
        description: string;
        evidence: string;
    }>;
    history: Array<{
        timestamp: number;
        type: string;
        description: string;
    }>;
    tensions: Array<{
        type: string;
        description: string;
        severity: number;
    }>;
}

export interface RelationshipContext {
    text: string;
    position: number;
    emotionalContext: EmotionAnalysis;
    relationshipIndicators: string[];
    interactionType: string;
}

export interface AnalysisResult {
    throughlines: {
        mainCharacter: string;
        impactCharacter: string;
        relationship: string;
        overallStory: string;
    };
    themes: {
        mainTheme: string;
        subThemes: string[];
    };
    beliefs: {
        core: string;
        supporting: string[];
        conflicting: string[];
    };
    progression: {
        stage: string;
        nextSteps: string[];
        recommendations: string[];
    };
    analysis: {
        strengths: string[];
        weaknesses: string[];
        opportunities: string[];
    };
}

export interface AnalysisState {
    result: AnalysisResult | null;
    loading: boolean;
    error: string | null;
}

export interface AnalysisRequest {
    text?: string;
    options?: {
        includeThemes?: boolean;
        includeBeliefs?: boolean;
        includeProgression?: boolean;
        includeAnalysis?: boolean;
    };
} 