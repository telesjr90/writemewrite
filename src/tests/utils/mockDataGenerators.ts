import type { 
    Character, 
    Relationship, 
    Theme, 
    PlotPoint, 
    AnalysisResult,
    TextAnalysis,
    NarrativeAnalysis,
    AnalysisMetadata 
} from '../../types';

export const generateMockCharacter = (id: string): Character => ({
    id,
    name: `Character ${id}`,
    type: 'protagonist',
    description: `Description for character ${id}`,
    relationships: [],
    attributes: {
        strength: Math.random(),
        intelligence: Math.random(),
        charisma: Math.random()
    },
    arc: {
        startingPoint: 'beginning',
        endingPoint: 'end',
        progression: [
            'Initial state',
            'Challenge faced',
            'Growth moment',
            'Final state'
        ]
    }
});

export const generateMockRelationship = (
    sourceId: string,
    targetId: string,
    type: string = 'ally',
    strength: number = Math.random()
): Relationship => ({
    type,
    strength,
    description: `Relationship between ${sourceId} and ${targetId}`,
    characterId: targetId
});

export const generateMockTheme = (id: string): Theme => ({
    id,
    name: `Theme ${id}`,
    strength: Math.random(),
    description: `Description for theme ${id}`
});

export const generateMockPlotPoint = (id: string): PlotPoint => ({
    id,
    description: `Plot point ${id}`,
    importance: Math.random(),
    timestamp: Date.now()
});

export const generateMockTextAnalysis = (): TextAnalysis => ({
    wordCount: Math.floor(Math.random() * 1000) + 100,
    charCount: Math.floor(Math.random() * 5000) + 500,
    readingTime: Math.floor(Math.random() * 10) + 1,
    paragraphCount: Math.floor(Math.random() * 20) + 1
});

export const generateMockNarrativeAnalysis = (characterCount: number = 3): NarrativeAnalysis => {
    const characters = Array.from({ length: characterCount }, (_, i) => 
        generateMockCharacter(`char${i + 1}`)
    );

    // Add relationships between characters
    characters.forEach((char, i) => {
        const nextIndex = (i + 1) % characterCount;
        char.relationships.push(
            generateMockRelationship(char.id, characters[nextIndex].id)
        );
    });

    return {
        characters,
        themes: [generateMockTheme('theme1'), generateMockTheme('theme2')],
        plotPoints: [generateMockPlotPoint('plot1'), generateMockPlotPoint('plot2')]
    };
};

export const generateMockMetadata = (): AnalysisMetadata => ({
    confidence: Math.random() * 0.5 + 0.5, // Between 0.5 and 1.0
    timestamp: Date.now(),
    version: '1.0.0'
});

export const generateMockAnalysisResponse = (characterCount: number = 3): AnalysisResult => ({
    textAnalysis: generateMockTextAnalysis(),
    narrativeAnalysis: generateMockNarrativeAnalysis(characterCount),
    metadata: generateMockMetadata()
}); 