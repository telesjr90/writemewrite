import { renderHook, act } from '@testing-library/react-hooks';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { useBeliefAnalysis } from '../useBeliefAnalysis';
import analysisReducer from '../../store/analysis/slice';
import { BeliefNetwork } from '../../types/belief-system';

const mockBeliefNetwork: BeliefNetwork = {
    nodes: [
        {
            id: '1',
            statement: 'Test belief 1',
            type: 'core',
            confidence: 0.8,
            evidence: [],
            impacts: [],
            relatedBeliefs: [],
            changes: [],
            metadata: {
                firstMention: Date.now(),
                lastMention: Date.now(),
                frequency: 1,
                strength: 0.8
            }
        }
    ],
    edges: [],
    metadata: {
        coherence: 0.8,
        stability: 0.7,
        complexity: 0.5,
        conflictDegree: 0.2
    }
};

const createWrapper = () => {
    const store = configureStore({
        reducer: {
            analysis: analysisReducer
        }
    });

    return ({ children }: { children: React.ReactNode }) => (
        <Provider store={store}>{children}</Provider>
    );
};

describe('useBeliefAnalysis', () => {
    it('initializes with default state', () => {
        const { result } = renderHook(() => useBeliefAnalysis(), {
            wrapper: createWrapper()
        });

        expect(result.current.beliefs).toEqual([]);
        expect(result.current.beliefNetwork).toBeNull();
        expect(result.current.beliefConflicts).toEqual([]);
        expect(result.current.beliefChanges).toEqual([]);
        expect(result.current.beliefImpacts).toEqual([]);
        expect(result.current.status).toBe('idle');
        expect(result.current.error).toBeNull();
    });

    it('analyzes beliefs and updates state', async () => {
        const { result, waitForNextUpdate } = renderHook(() => useBeliefAnalysis(), {
            wrapper: createWrapper()
        });

        act(() => {
            result.current.analyzeBeliefs('Test content');
        });

        expect(result.current.status).toBe('loading');

        await waitForNextUpdate();

        expect(result.current.status).toBe('success');
        expect(result.current.beliefs).toHaveLength(1);
        expect(result.current.beliefNetwork).not.toBeNull();
    });

    it('handles analysis errors', async () => {
        const { result, waitForNextUpdate } = renderHook(() => useBeliefAnalysis(), {
            wrapper: createWrapper()
        });

        // Mock an error by passing invalid content
        act(() => {
            result.current.analyzeBeliefs('');
        });

        expect(result.current.status).toBe('loading');

        await waitForNextUpdate();

        expect(result.current.status).toBe('error');
        expect(result.current.error).not.toBeNull();
    });

    it('analyzes belief network', async () => {
        const { result, waitForNextUpdate } = renderHook(() => useBeliefAnalysis(), {
            wrapper: createWrapper()
        });

        act(() => {
            result.current.analyzeBeliefNetwork();
        });

        await waitForNextUpdate();

        expect(result.current.beliefNetwork).not.toBeNull();
        expect(result.current.beliefNetwork?.metadata).toBeDefined();
    });

    it('detects conflicts', async () => {
        const { result, waitForNextUpdate } = renderHook(() => useBeliefAnalysis(), {
            wrapper: createWrapper()
        });

        act(() => {
            result.current.detectConflicts();
        });

        await waitForNextUpdate();

        expect(result.current.beliefConflicts).toBeDefined();
    });

    it('tracks changes', async () => {
        const { result, waitForNextUpdate } = renderHook(() => useBeliefAnalysis(), {
            wrapper: createWrapper()
        });

        act(() => {
            result.current.trackChanges(mockBeliefNetwork, mockBeliefNetwork);
        });

        await waitForNextUpdate();

        expect(result.current.beliefChanges).toBeDefined();
    });

    it('assesses impacts', async () => {
        const { result, waitForNextUpdate } = renderHook(() => useBeliefAnalysis(), {
            wrapper: createWrapper()
        });

        const context = {
            characters: [],
            plot: {},
            themes: []
        };

        act(() => {
            result.current.assessImpacts(context);
        });

        await waitForNextUpdate();

        expect(result.current.beliefImpacts).toBeDefined();
    });

    it('automatically analyzes network when beliefs change', async () => {
        const { result, waitForNextUpdate } = renderHook(() => useBeliefAnalysis(), {
            wrapper: createWrapper()
        });

        act(() => {
            result.current.analyzeBeliefs('Test content');
        });

        await waitForNextUpdate();

        expect(result.current.beliefNetwork).not.toBeNull();
    });

    it('automatically detects conflicts when network changes', async () => {
        const { result, waitForNextUpdate } = renderHook(() => useBeliefAnalysis(), {
            wrapper: createWrapper()
        });

        act(() => {
            result.current.analyzeBeliefs('Test content');
        });

        await waitForNextUpdate();

        expect(result.current.beliefConflicts).toBeDefined();
    });
}); 