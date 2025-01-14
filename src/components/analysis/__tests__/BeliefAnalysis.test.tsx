import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import configureStore from 'redux-mock-store';
import BeliefAnalysis from '../BeliefAnalysis';
import { BeliefNetwork } from '../../../types/belief-system';

const mockStore = configureStore([]);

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
        },
        {
            id: '2',
            statement: 'Test belief 2',
            type: 'supporting',
            confidence: 0.7,
            evidence: [],
            impacts: [],
            relatedBeliefs: [],
            changes: [],
            metadata: {
                firstMention: Date.now(),
                lastMention: Date.now(),
                frequency: 1,
                strength: 0.7
            }
        }
    ],
    edges: [
        {
            id: '1',
            targetBeliefId: '2',
            type: 'supports',
            strength: 0.8,
            evidence: []
        }
    ],
    metadata: {
        coherence: 0.8,
        stability: 0.7,
        complexity: 0.5,
        conflictDegree: 0.2
    }
};

const mockInitialState = {
    analysis: {
        beliefs: mockBeliefNetwork.nodes,
        beliefNetwork: mockBeliefNetwork,
        beliefConflicts: [],
        beliefChanges: [],
        beliefImpacts: [],
        beliefAnalysisStatus: 'success',
        beliefAnalysisError: null
    }
};

describe('BeliefAnalysis', () => {
    let store: any;

    beforeEach(() => {
        store = mockStore(mockInitialState);
    });

    it('renders loading state', () => {
        store = mockStore({
            analysis: {
                ...mockInitialState.analysis,
                beliefAnalysisStatus: 'loading'
            }
        });

        render(
            <Provider store={store}>
                <BeliefAnalysis content="Test content" />
            </Provider>
        );

        expect(screen.getByText('Analyzing beliefs...')).toBeInTheDocument();
    });

    it('renders error state', () => {
        const error = 'Test error';
        store = mockStore({
            analysis: {
                ...mockInitialState.analysis,
                beliefAnalysisStatus: 'error',
                beliefAnalysisError: error
            }
        });

        render(
            <Provider store={store}>
                <BeliefAnalysis content="Test content" />
            </Provider>
        );

        expect(screen.getByText(`Error: ${error}`)).toBeInTheDocument();
    });

    it('renders empty state when no beliefs are detected', () => {
        store = mockStore({
            analysis: {
                ...mockInitialState.analysis,
                beliefs: []
            }
        });

        render(
            <Provider store={store}>
                <BeliefAnalysis content="Test content" />
            </Provider>
        );

        expect(screen.getByText('No beliefs detected.')).toBeInTheDocument();
    });

    it('renders belief network and metrics', () => {
        render(
            <Provider store={store}>
                <BeliefAnalysis content="Test content" />
            </Provider>
        );

        expect(screen.getByText('Network Metrics')).toBeInTheDocument();
        expect(screen.getByText(/Coherence:/)).toBeInTheDocument();
        expect(screen.getByText(/Stability:/)).toBeInTheDocument();
        expect(screen.getByText(/Complexity:/)).toBeInTheDocument();
        expect(screen.getByText(/Conflict Degree:/)).toBeInTheDocument();
    });

    it('renders conflicts section', () => {
        const conflicts = [
            {
                beliefs: ['1', '2'],
                type: 'direct',
                severity: 0.8,
                evidence: []
            }
        ];

        store = mockStore({
            analysis: {
                ...mockInitialState.analysis,
                beliefConflicts: conflicts
            }
        });

        render(
            <Provider store={store}>
                <BeliefAnalysis content="Test content" />
            </Provider>
        );

        expect(screen.getByText('Conflicts')).toBeInTheDocument();
        expect(screen.getByText(/direct conflict/i)).toBeInTheDocument();
        expect(screen.getByText(/Severity:/)).toBeInTheDocument();
    });

    it('renders changes section', () => {
        const changes = [
            {
                id: '1',
                timestamp: Date.now(),
                type: 'strengthened',
                previousState: {
                    statement: 'Previous belief',
                    confidence: 0.6
                },
                cause: 'New evidence',
                evidence: []
            }
        ];

        store = mockStore({
            analysis: {
                ...mockInitialState.analysis,
                beliefChanges: changes
            }
        });

        render(
            <Provider store={store}>
                <BeliefAnalysis content="Test content" />
            </Provider>
        );

        expect(screen.getByText('Recent Changes')).toBeInTheDocument();
        expect(screen.getByText(/strengthened/i)).toBeInTheDocument();
        expect(screen.getByText('New evidence')).toBeInTheDocument();
    });

    it('renders impacts section', () => {
        const impacts = [
            {
                beliefId: '1',
                impacts: [
                    {
                        id: '1',
                        targetId: 'character1',
                        targetType: 'character',
                        type: 'positive',
                        strength: 0.8,
                        description: 'Test impact',
                        evidence: []
                    }
                ]
            }
        ];

        store = mockStore({
            analysis: {
                ...mockInitialState.analysis,
                beliefImpacts: impacts
            }
        });

        render(
            <Provider store={store}>
                <BeliefAnalysis content="Test content" />
            </Provider>
        );

        expect(screen.getByText('Story Impacts')).toBeInTheDocument();
        expect(screen.getByText(/character/i)).toBeInTheDocument();
        expect(screen.getByText('Test impact')).toBeInTheDocument();
    });
}); 