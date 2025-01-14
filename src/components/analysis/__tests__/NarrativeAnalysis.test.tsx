import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { NarrativeAnalysis } from '../NarrativeAnalysis';
import { analysisReducer } from '../../../store/analysis/slice';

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

const createMockStore = (initialState = {}) => {
    return configureStore({
        reducer: {
            analysis: analysisReducer
        },
        preloadedState: {
            analysis: {
                storyPoints: mockStoryPoints,
                characterJourneys: mockCharacterJourneys,
                throughlines: mockThroughlines,
                themes: mockThemes,
                consistency: mockConsistency,
                narrativeAnalysisStatus: 'success',
                narrativeAnalysisError: null,
                ...initialState
            }
        }
    });
};

describe('NarrativeAnalysis', () => {
    it('renders loading state', () => {
        const store = createMockStore({
            narrativeAnalysisStatus: 'loading'
        });

        render(
            <Provider store={store}>
                <NarrativeAnalysis text="Test text" />
            </Provider>
        );

        expect(screen.getByText('Analyzing narrative structure...')).toBeInTheDocument();
    });

    it('renders error state', () => {
        const store = createMockStore({
            narrativeAnalysisStatus: 'error',
            narrativeAnalysisError: 'Test error'
        });

        render(
            <Provider store={store}>
                <NarrativeAnalysis text="Test text" />
            </Provider>
        );

        expect(screen.getByText('Error analyzing narrative')).toBeInTheDocument();
        expect(screen.getByText('Test error')).toBeInTheDocument();
    });

    it('renders story points', () => {
        const store = createMockStore();

        render(
            <Provider store={store}>
                <NarrativeAnalysis text="Test text" />
            </Provider>
        );

        expect(screen.getByText('Story Points')).toBeInTheDocument();
        expect(screen.getByText('Test story point')).toBeInTheDocument();
    });

    it('renders character journeys', () => {
        const store = createMockStore();

        render(
            <Provider store={store}>
                <NarrativeAnalysis text="Test text" />
            </Provider>
        );

        expect(screen.getByText('Character Journeys')).toBeInTheDocument();
        expect(screen.getByText('Test Character')).toBeInTheDocument();
    });

    it('renders throughlines', () => {
        const store = createMockStore();

        render(
            <Provider store={store}>
                <NarrativeAnalysis text="Test text" />
            </Provider>
        );

        expect(screen.getByText('Throughlines')).toBeInTheDocument();
        expect(screen.getByText('Test throughline')).toBeInTheDocument();
        expect(screen.getByText('Test milestone')).toBeInTheDocument();
    });

    it('renders themes', () => {
        const store = createMockStore();

        render(
            <Provider store={store}>
                <NarrativeAnalysis text="Test text" />
            </Provider>
        );

        expect(screen.getByText('Themes')).toBeInTheDocument();
        expect(screen.getByText('Test Theme')).toBeInTheDocument();
        expect(screen.getByText('Test theme description')).toBeInTheDocument();
    });

    it('renders consistency issues', () => {
        const store = createMockStore();

        render(
            <Provider store={store}>
                <NarrativeAnalysis text="Test text" />
            </Provider>
        );

        expect(screen.getByText('Consistency Check')).toBeInTheDocument();
        expect(screen.getByText('Test issue')).toBeInTheDocument();
        expect(screen.getByText('Test suggestion')).toBeInTheDocument();
    });

    it('handles close button click', () => {
        const onClose = jest.fn();
        const store = createMockStore();

        render(
            <Provider store={store}>
                <NarrativeAnalysis text="Test text" onClose={onClose} />
            </Provider>
        );

        fireEvent.click(screen.getByRole('button', { name: '×' }));
        expect(onClose).toHaveBeenCalled();
    });

    it('handles story point selection', () => {
        const store = createMockStore();

        render(
            <Provider store={store}>
                <NarrativeAnalysis text="Test text" />
            </Provider>
        );

        fireEvent.click(screen.getByText('Test story point'));
        expect(screen.getByText('Test story point').closest('.narrative-node')).toHaveClass('selected');
    });

    it('analyzes narrative on mount', async () => {
        const store = createMockStore();

        render(
            <Provider store={store}>
                <NarrativeAnalysis text="Test text" />
            </Provider>
        );

        await waitFor(() => {
            expect(screen.getByText('Test story point')).toBeInTheDocument();
            expect(screen.getByText('Test Character')).toBeInTheDocument();
            expect(screen.getByText('Test throughline')).toBeInTheDocument();
            expect(screen.getByText('Test Theme')).toBeInTheDocument();
            expect(screen.getByText('Test issue')).toBeInTheDocument();
        });
    });
}); 