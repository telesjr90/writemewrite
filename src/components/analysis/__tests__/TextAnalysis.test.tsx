import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import configureStore from 'redux-mock-store';
import { TextAnalysis } from '../TextAnalysis';
import { useTextAnalysis } from '../../../hooks/useTextAnalysis';

// Mock the useTextAnalysis hook
jest.mock('../../../hooks/useTextAnalysis');

const mockStore = configureStore([]);

describe('TextAnalysis', () => {
    const mockText = 'Sample text for analysis';
    const mockAnalysisResult = {
        styleMetrics: {
            id: '1',
            wordCount: 100,
            sentenceCount: 5,
            paragraphCount: 2,
            averageWordLength: 5,
            averageSentenceLength: 20,
            averageParagraphLength: 50,
            vocabularyDiversity: 0.8,
            wordFrequencies: {},
            partOfSpeechDistribution: {},
            punctuationDistribution: {},
            linguisticFeatures: {
                passiveVoice: 0.1,
                adverbUsage: 0.2,
                complexWords: 0.3,
                transitionWords: 0.15,
                sentenceVariety: 0.7
            }
        },
        readabilityScore: {
            id: '2',
            fleschKincaid: { score: 70, grade: 'Standard' },
            gunningFog: { score: 12, grade: 'Standard' },
            smog: { score: 11, grade: 'Standard' },
            automatedReadability: { score: 10, grade: 'Standard' },
            colemanLiau: { score: 11, grade: 'Standard' },
            overallScore: 65,
            targetAudience: 'General Audience',
            suggestions: ['Make sentences shorter']
        },
        toneAnalysis: {
            id: '3',
            overall: {
                primary: 'neutral',
                secondary: ['positive'],
                confidence: 0.8
            },
            segments: [],
            progression: [],
            emotionalArcs: []
        },
        pacingAnalysis: {
            id: '4',
            overall: {
                rating: 'moderate',
                score: 0.6,
                consistency: 0.7
            },
            segments: [],
            transitions: [],
            suggestions: [],
            rhythm: {
                pattern: 'mixed',
                variability: 0.5,
                effectiveness: 0.7
            }
        },
        genreClassification: {
            id: '5',
            primary: {
                genre: 'fiction',
                confidence: 0.9,
                features: ['narrative']
            },
            secondary: [],
            elements: [],
            marketAlignment: {
                score: 0.8,
                targetMarket: 'Young Adult',
                recommendations: []
            }
        },
        writingStyle: {
            id: '6',
            fingerprint: {
                uniqueness: 0.7,
                consistency: 0.8,
                signature: {}
            },
            patterns: [],
            influences: [],
            distinctiveness: {
                score: 0.75,
                uniqueFeatures: [],
                commonFeatures: []
            },
            evolution: []
        }
    };

    beforeEach(() => {
        (useTextAnalysis as jest.Mock).mockReset();
    });

    it('renders loading state', () => {
        (useTextAnalysis as jest.Mock).mockReturnValue({
            textAnalysis: null,
            status: 'loading',
            error: null,
            analyzeText: jest.fn()
        });

        render(
            <Provider store={mockStore({})}>
                <TextAnalysis text={mockText} />
            </Provider>
        );

        expect(screen.getByText('Analyzing text...')).toBeInTheDocument();
        expect(screen.getByTestId('spinner')).toBeInTheDocument();
    });

    it('renders error state', () => {
        const mockError = 'Analysis failed';
        (useTextAnalysis as jest.Mock).mockReturnValue({
            textAnalysis: null,
            status: 'error',
            error: mockError,
            analyzeText: jest.fn()
        });

        render(
            <Provider store={mockStore({})}>
                <TextAnalysis text={mockText} />
            </Provider>
        );

        expect(screen.getByText('Error')).toBeInTheDocument();
        expect(screen.getByText(mockError)).toBeInTheDocument();
        expect(screen.getByText('Retry')).toBeInTheDocument();
    });

    it('renders analysis results', () => {
        (useTextAnalysis as jest.Mock).mockReturnValue({
            textAnalysis: mockAnalysisResult,
            status: 'success',
            error: null,
            analyzeText: jest.fn()
        });

        render(
            <Provider store={mockStore({})}>
                <TextAnalysis text={mockText} />
            </Provider>
        );

        // Style Metrics
        expect(screen.getByText('Style Metrics')).toBeInTheDocument();
        expect(screen.getByText('100')).toBeInTheDocument(); // Word Count
        expect(screen.getByText('5')).toBeInTheDocument(); // Sentence Count

        // Readability
        expect(screen.getByText('Readability')).toBeInTheDocument();
        expect(screen.getByText('General Audience')).toBeInTheDocument();
        expect(screen.getByText('Make sentences shorter')).toBeInTheDocument();

        // Tone Analysis
        expect(screen.getByText('Tone Analysis')).toBeInTheDocument();
        expect(screen.getByText('neutral')).toBeInTheDocument();

        // Pacing Analysis
        expect(screen.getByText('Pacing Analysis')).toBeInTheDocument();
        expect(screen.getByText('Moderate')).toBeInTheDocument();

        // Genre Classification
        expect(screen.getByText('Genre Classification')).toBeInTheDocument();
        expect(screen.getByText('fiction')).toBeInTheDocument();

        // Writing Style
        expect(screen.getByText('Writing Style')).toBeInTheDocument();
        expect(screen.getByText('70%')).toBeInTheDocument(); // Uniqueness
    });

    it('calls analyzeText on mount', () => {
        const mockAnalyzeText = jest.fn();
        (useTextAnalysis as jest.Mock).mockReturnValue({
            textAnalysis: null,
            status: 'idle',
            error: null,
            analyzeText: mockAnalyzeText
        });

        render(
            <Provider store={mockStore({})}>
                <TextAnalysis text={mockText} />
            </Provider>
        );

        expect(mockAnalyzeText).toHaveBeenCalledWith(mockText);
    });

    it('calls onClose when close button is clicked', () => {
        const mockOnClose = jest.fn();
        (useTextAnalysis as jest.Mock).mockReturnValue({
            textAnalysis: mockAnalysisResult,
            status: 'success',
            error: null,
            analyzeText: jest.fn()
        });

        render(
            <Provider store={mockStore({})}>
                <TextAnalysis text={mockText} onClose={mockOnClose} />
            </Provider>
        );

        fireEvent.click(screen.getByText('×'));
        expect(mockOnClose).toHaveBeenCalled();
    });

    it('retries analysis when retry button is clicked', () => {
        const mockAnalyzeText = jest.fn();
        (useTextAnalysis as jest.Mock).mockReturnValue({
            textAnalysis: null,
            status: 'error',
            error: 'Analysis failed',
            analyzeText: mockAnalyzeText
        });

        render(
            <Provider store={mockStore({})}>
                <TextAnalysis text={mockText} />
            </Provider>
        );

        fireEvent.click(screen.getByText('Retry'));
        expect(mockAnalyzeText).toHaveBeenCalledWith(mockText);
    });
}); 