export interface Character {
    id: string;
    name: string;
    type: string;
    description?: string;
    relationships: Relationship[];
    attributes: {
        strength: number;
        intelligence: number;
        charisma: number;
    };
    arc: {
        startingPoint: string;
        endingPoint: string;
        progression: string[];
    };
}

export interface Story {
    id: string;
    title: string;
    content: string;
    characters: Character[];
    plotPoints: PlotPoint[];
    themes: Theme[];
    metadata: {
        createdAt: string;
        updatedAt: string;
        version: string;
    };
}

export interface TestContext {
    userId: string;
    sessionId: string;
    permissions: string[];
    settings: {
        theme: string;
        language: string;
        notifications: boolean;
    };
}

export interface PlotPoint {
    id: string;
    description: string;
    importance: number;
    timestamp?: number;
}

export interface Theme {
    id: string;
    name: string;
    strength: number;
    description?: string;
}

export interface Relationship {
    type: string;
    strength: number;
    description: string;
    characterId: string;
}

export interface TextAnalysis {
    wordCount: number;
    charCount: number;
    readingTime: number;
    paragraphCount: number;
}

export interface NarrativeAnalysis {
    characters: Character[];
    themes: Theme[];
    plotPoints: PlotPoint[];
}

export interface AnalysisMetadata {
    confidence: number;
    timestamp: number;
    version: string;
}

export interface AnalysisResult {
    textAnalysis: TextAnalysis;
    narrativeAnalysis: NarrativeAnalysis;
    metadata: AnalysisMetadata;
}