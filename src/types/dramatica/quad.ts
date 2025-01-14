export interface QuadElement {
    name: string;
    type: 'universe' | 'physics' | 'psychology' | 'mind';
    elements: string[];
    relationships: {
        dynamic: string[];
        companion: string[];
        dependent: string[];
    };
}

export interface DramaticaQuad {
    universe: QuadElement;
    physics: QuadElement;
    psychology: QuadElement;
    mind: QuadElement;
} 