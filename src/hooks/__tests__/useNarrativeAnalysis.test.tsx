import { renderHook, act } from '@testing-library/react-hooks';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { useNarrativeAnalysis } from '../useNarrativeAnalysis';
import { analysisReducer } from '../../store/analysis/slice';

const mockStoryPoints = [
    {
        id: '1',
        text: 'Test story point',
        type: 'goal',
        confidence: 0.8,
        metadata: { key: 'value' },
        evidence: [{ text: 'Evidence 1', confidence: 0.7 }]
    }
];

const mockCharacterJourneys = [
    {
        characterId: '1',
        characterName: 'Test Character',
        duration: 100,
        states: [
            {
                type: 'motivation',
                text: 'Test state',
                timestamp: 50,
                position: { start: 0, end: 10 },
                impact: 0.8
            }
        ]
    }
];

const mockThroughlines = [
    {
        id: '1',
        type: 'main',
        description: 'Test throughline',
        progression: {
            start: 0,
            end: 100,
            milestones: [
                {
                    position: 50,
                    description: 'Test milestone',
                    significance: 0.8
                }
            ]
        }
    }
];

const mockThemes = [
    {
        id: '1',
        name: 'Test Theme',
        description: 'Test theme description',
        occurrences: [
            {
                text: 'Test occurrence',
                position: { start: 0, end: 10 },
                type: 'explicit',
                strength: 0.7
            }
        ]
    }
];

const mockConsistency = [
    {
        id: '1',
        description: 'Test issue',
        severity: 0.8,
        locations: [
            {
                start: 0,
                end: 10,
                context: 'Test context'
            }
        ],
        suggestions: ['Test suggestion']
    }
];

const createWrapper = (initialState = {}) => {
    const store = configureStore({
        reducer: {
            analysis: analysisReducer
        },
        preloadedState: {
            analysis: {
                storyPoints: [],
                characterJourneys: [],
                throughlines: [],
                themes: [],
                consistency: [],
                narrativeAnalysisStatus: 'idle',
                narrativeAnalysisError: null,
                ...initialState
            }
        }
    });

    return ({ children }: { children: React.ReactNode }) => (
        <Provider store={store}>{children}</Provider>
    );
};

describe('useNarrativeAnalysis', () => {
    it('initializes with default state', () => {
        const { result } = renderHook(() => useNarrativeAnalysis(), {
            wrapper: createWrapper()
        });

        expect(result.current.storyPoints).toEqual([]);
        expect(result.current.characterJourneys).toEqual([]);
        expect(result.current.throughlines).toEqual([]);
        expect(result.current.themes).toEqual([]);
        expect(result.current.consistency).toEqual([]);
        expect(result.current.status).toBe('idle');
        expect(result.current.error).toBeNull();
    });

    it('analyzes narrative successfully', async () => {
        const { result } = renderHook(() => useNarrativeAnalysis(), {
            wrapper: createWrapper()
        });

        await act(async () => {
            await result.current.analyzeNarrative('Test text');
        });

        expect(result.current.status).toBe('success');
        expect(result.current.storyPoints).toHaveLength(1);
        expect(result.current.characterJourneys).toHaveLength(1);
        expect(result.current.throughlines).toHaveLength(1);
        expect(result.current.themes).toHaveLength(1);
        expect(result.current.consistency).toHaveLength(1);
    });

    it('handles analysis error', async () => {
        const { result } = renderHook(() => useNarrativeAnalysis(), {
            wrapper: createWrapper()
        });

        await act(async () => {
            await result.current.analyzeNarrative('');
        });

        expect(result.current.status).toBe('error');
        expect(result.current.error).toBeTruthy();
    });

    it('extracts story points', async () => {
        const { result } = renderHook(() => useNarrativeAnalysis(), {
            wrapper: createWrapper()
        });

        await act(async () => {
            await result.current.extractStoryPoints('Test text', {
                minConfidence: 0.8,
                maxStoryPoints: 10
            });
        });

        expect(result.current.status).toBe('success');
        expect(result.current.storyPoints).toEqual(mockStoryPoints);
    });

    it('analyzes character journeys', async () => {
        const { result } = renderHook(() => useNarrativeAnalysis(), {
            wrapper: createWrapper()
        });

        await act(async () => {
            await result.current.analyzeCharacterJourneys('Test text', ['1']);
        });

        expect(result.current.status).toBe('success');
        expect(result.current.characterJourneys).toEqual(mockCharacterJourneys);
    });

    it('analyzes throughlines', async () => {
        const { result } = renderHook(() => useNarrativeAnalysis(), {
            wrapper: createWrapper({
                storyPoints: mockStoryPoints
            })
        });

        await act(async () => {
            await result.current.analyzeThroughlines('Test text');
        });

        expect(result.current.status).toBe('success');
        expect(result.current.throughlines).toEqual(mockThroughlines);
    });

    it('extracts themes', async () => {
        const { result } = renderHook(() => useNarrativeAnalysis(), {
            wrapper: createWrapper()
        });

        await act(async () => {
            await result.current.extractThemes('Test text', {
                minConfidence: 0.7
            });
        });

        expect(result.current.status).toBe('success');
        expect(result.current.themes).toEqual(mockThemes);
    });

    it('checks consistency', async () => {
        const { result } = renderHook(() => useNarrativeAnalysis(), {
            wrapper: createWrapper({
                storyPoints: mockStoryPoints,
                characterJourneys: mockCharacterJourneys,
                throughlines: mockThroughlines
            })
        });

        await act(async () => {
            await result.current.checkConsistency('Test text');
        });

        expect(result.current.status).toBe('success');
        expect(result.current.consistency).toEqual(mockConsistency);
    });

    it('handles invalid input for story points', async () => {
        const { result } = renderHook(() => useNarrativeAnalysis(), {
            wrapper: createWrapper()
        });

        await act(async () => {
            await result.current.extractStoryPoints('');
        });

        expect(result.current.status).toBe('error');
        expect(result.current.error).toBeTruthy();
    });

    it('handles invalid input for character journeys', async () => {
        const { result } = renderHook(() => useNarrativeAnalysis(), {
            wrapper: createWrapper()
        });

        await act(async () => {
            await result.current.analyzeCharacterJourneys('', []);
        });

        expect(result.current.status).toBe('error');
        expect(result.current.error).toBeTruthy();
    });

    it('handles invalid input for throughlines', async () => {
        const { result } = renderHook(() => useNarrativeAnalysis(), {
            wrapper: createWrapper()
        });

        await act(async () => {
            await result.current.analyzeThroughlines('');
        });

        expect(result.current.status).toBe('error');
        expect(result.current.error).toBeTruthy();
    });

    it('handles invalid input for themes', async () => {
        const { result } = renderHook(() => useNarrativeAnalysis(), {
            wrapper: createWrapper()
        });

        await act(async () => {
            await result.current.extractThemes('');
        });

        expect(result.current.status).toBe('error');
        expect(result.current.error).toBeTruthy();
    });

    it('handles invalid input for consistency check', async () => {
        const { result } = renderHook(() => useNarrativeAnalysis(), {
            wrapper: createWrapper()
        });

        await act(async () => {
            await result.current.checkConsistency('');
        });

        expect(result.current.status).toBe('error');
        expect(result.current.error).toBeTruthy();
    });
}); 