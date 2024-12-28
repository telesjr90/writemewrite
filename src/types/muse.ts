export interface IdeaGenerationConfig {
    category?: string;
    complexity?: 'simple' | 'moderate' | 'complex';
    length?: 'short' | 'medium' | 'long';
}

export interface CollaborationConfig {
    mode: 'realtime' | 'async';
    participants?: string[];
    permissions?: string[];
}

export interface MuseState {
    currentIdea?: string;
    collaborators: string[];
    lastUpdate: number;
} 