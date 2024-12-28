import { Character, Story, TestContext } from '../../types';

export const createTestStory = (): Story => ({
  id: 'test-story-1',
  title: 'Test Story',
  content: 'Test story content',
  characters: [],
  plotPoints: [],
  themes: [],
  metadata: {
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    version: '1.0.0'
  }
});

export const createTestContext = (): TestContext => ({
  userId: 'test-user-1',
  sessionId: 'test-session-1',
  permissions: ['read', 'write'],
  settings: {
    theme: 'light',
    language: 'en',
    notifications: true
  }
});

export const createTestCharacter = (overrides: Partial<Character> = {}): Character => ({
  id: 'test-character-1',
  name: 'Test Character',
  type: 'protagonist',
  description: 'A test character',
  relationships: [],
  attributes: {
    strength: 0.5,
    intelligence: 0.5,
    charisma: 0.5
  },
  arc: {
    startingPoint: 'beginning',
    endingPoint: 'end',
    progression: []
  },
  ...overrides
});

export const createTestPlotPoint = () => ({
  id: 'test-plot-1',
  description: 'Test plot point',
  importance: 0.5,
  characters: [],
  type: 'major' as const
});

export const createTestTheme = () => ({
  id: 'test-theme-1',
  name: 'Test Theme',
  description: 'A test theme',
  strength: 0.5,
  occurrences: []
});

export const mockAnalysisResult = () => ({
  textAnalysis: {
    wordCount: 100,
    charCount: 500,
    readingTime: 1,
    paragraphCount: 5
  },
  narrativeAnalysis: {
    characters: [createTestCharacter()],
    plotPoints: [createTestPlotPoint()],
    themes: [createTestTheme()]
  },
  metadata: {
    confidence: 0.8,
    processingTime: 100
  }
}); 