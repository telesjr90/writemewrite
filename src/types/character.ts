export interface CharacterNode {
    id: string;
    name: string;
    type?: string;
    connections: string[];
    relationships?: Array<{
        targetId: string;
        type: string;
    }>;
}

export interface CharacterArc {
    characterId: string;
    development: string[];
    connections: string[];
} 