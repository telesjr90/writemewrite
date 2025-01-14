import { AnalysisStatus, AnalysisType } from '../../types';
import { NarrativeAnalysisResult } from '../../types/narrative';

export const mockNarrativeData: NarrativeAnalysisResult = {
  id: 'narrative-analysis-1',
  type: AnalysisType.NARRATIVE,
  status: AnalysisStatus.COMPLETED,
  createdAt: '2024-03-20T10:00:00Z',
  updatedAt: '2024-03-20T10:05:00Z',
  plotPoints: [
    {
      id: 'pp1',
      chapter: 1,
      type: 'setup',
      description: 'Harry discovers he is a wizard',
      significance: 'Establishes the protagonist and the magical world',
      characters: ['Harry Potter'],
      themes: ['Identity', 'Discovery'],
    },
    {
      id: 'pp2',
      chapter: 3,
      type: 'rising_action',
      description: "Harry learns about the Sorcerer's Stone",
      significance: 'Introduces the main conflict and mystery',
      characters: ['Harry Potter', 'Ron Weasley', 'Hermione Granger'],
      themes: ['Mystery', 'Friendship'],
    },
    {
      id: 'pp3',
      chapter: 15,
      type: 'climax',
      description: 'Confrontation with Quirrell/Voldemort',
      significance: 'First direct conflict with the antagonist',
      characters: ['Harry Potter', 'Voldemort', 'Quirrell'],
      themes: ['Good vs Evil', 'Sacrifice'],
    },
    {
      id: 'pp4',
      chapter: 16,
      type: 'falling_action',
      description: 'Recovery in the hospital wing',
      significance: "Aftermath and revelation of Dumbledore's protection",
      characters: ['Harry Potter', 'Dumbledore'],
      themes: ['Protection', 'Love'],
    },
    {
      id: 'pp5',
      chapter: 17,
      type: 'resolution',
      description: 'House cup celebration',
      significance: 'Recognition of heroism and friendship',
      characters: [
        'Harry Potter',
        'Ron Weasley',
        'Hermione Granger',
        'Neville Longbottom',
      ],
      themes: ['Friendship', 'Courage'],
    },
  ],
  storyArcs: [
    {
      id: 'arc1',
      name: "The Stone's Protection",
      type: 'main',
      plotPoints: ['pp1', 'pp2', 'pp3'],
      resolution: {
        status: 'resolved',
        outcome: 'Stone is protected and destroyed',
      },
    },
    {
      id: 'arc2',
      name: 'Friendship Formation',
      type: 'character',
      plotPoints: ['pp1', 'pp2', 'pp5'],
      resolution: {
        status: 'resolved',
        outcome: 'Strong friendship bond established',
      },
    },
  ],
  conflicts: [
    {
      id: 'conflict1',
      type: 'external',
      description: 'Harry vs Voldemort/Quirrell',
      parties: ['Harry Potter', 'Voldemort/Quirrell'],
      intensity: 0.9,
      resolution: {
        outcome: 'Harry prevents Voldemort from obtaining the Stone',
        impact: 0.8,
      },
    },
    {
      id: 'conflict2',
      type: 'internal',
      description: "Harry's self-doubt about belonging",
      parties: ['Harry Potter'],
      intensity: 0.7,
      resolution: {
        outcome: 'Harry proves his worth and finds his place',
        impact: 0.9,
      },
    },
  ],
  metrics: {
    coherence: 0.85,
    engagement: 0.9,
    complexity: 0.75,
    consistency: 0.95,
    pacing: {
      byChapter: [
        { chapter: 1, tempo: 0.6, tension: 0.3, events: 2 },
        { chapter: 3, tempo: 0.7, tension: 0.5, events: 3 },
        { chapter: 15, tempo: 0.9, tension: 0.95, events: 4 },
        { chapter: 16, tempo: 0.6, tension: 0.4, events: 2 },
        { chapter: 17, tempo: 0.7, tension: 0.2, events: 3 },
      ],
    },
  },
};
