import { renderHook, act } from '@testing-library/react-hooks';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { useTextAnalysis } from '../useTextAnalysis';
import analysisReducer, {
    setTextAnalysis,
    setTextAnalysisStatus,
    setTextAnalysisError
} from '../../store/analysis/slice';
import { TextAnalyzer } from '../../services/TextAnalyzer';

// Mock TextAnalyzer
jest.mock('../../services/TextAnalyzer');

describe('useTextAnalysis', () => {
    const mockStore = configureStore({
        reducer: {
            analysis: analysisReducer
        }
    });

    const wrapper = ({ children }: { children: React.ReactNode }) => (
        <Provider store={mockStore}>{children}</Provider>
    );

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
        jest.clearAllMocks();
        (TextAnalyzer as jest.Mock).mockImplementation(() => ({
            analyzeText: jest.fn().mockResolvedValue(mockAnalysisResult),
            calculateStyleMetrics: jest.fn().mockResolvedValue(mockAnalysisResult.styleMetrics),
            calculateReadability: jest.fn().mockResolvedValue(mockAnalysisResult.readabilityScore),
            analyzeTone: jest.fn().mockResolvedValue(mockAnalysisResult.toneAnalysis),
            analyzePacing: jest.fn().mockResolvedValue(mockAnalysisResult.pacingAnalysis),
            classifyGenre: jest.fn().mockResolvedValue(mockAnalysisResult.genreClassification),
            analyzeWritingStyle: jest.fn().mockResolvedValue(mockAnalysisResult.writingStyle)
        }));
    });

    it('initializes with default state', () => {
        const { result } = renderHook(() => useTextAnalysis(), { wrapper });

        expect(result.current.textAnalysis).toBeNull();
        expect(result.current.status).toBe('idle');
        expect(result.current.error).toBeNull();
    });

    it('analyzes text successfully', async () => {
        const { result } = renderHook(() => useTextAnalysis(), { wrapper });

        await act(async () => {
            await result.current.analyzeText('Sample text');
        });

        expect(result.current.textAnalysis).toEqual(mockAnalysisResult);
        expect(result.current.status).toBe('success');
        expect(result.current.error).toBeNull();
    });

    it('handles analysis error', async () => {
        const mockError = new Error('Analysis failed');
        (TextAnalyzer as jest.Mock).mockImplementation(() => ({
            analyzeText: jest.fn().mockRejectedValue(mockError)
        }));

        const { result } = renderHook(() => useTextAnalysis(), { wrapper });

        await act(async () => {
            try {
                await result.current.analyzeText('Sample text');
            } catch (error) {
                expect(error).toBe(mockError);
            }
        });

        expect(result.current.status).toBe('error');
        expect(result.current.error).toBe(mockError.message);
    });

    it('calculates style metrics', async () => {
        const { result } = renderHook(() => useTextAnalysis(), { wrapper });

        const metrics = await act(async () => {
            return await result.current.calculateStyleMetrics('Sample text');
        });

        expect(metrics).toEqual(mockAnalysisResult.styleMetrics);
    });

    it('calculates readability', async () => {
        const { result } = renderHook(() => useTextAnalysis(), { wrapper });

        const readability = await act(async () => {
            return await result.current.calculateReadability('Sample text');
        });

        expect(readability).toEqual(mockAnalysisResult.readabilityScore);
    });

    it('analyzes tone', async () => {
        const { result } = renderHook(() => useTextAnalysis(), { wrapper });

        const tone = await act(async () => {
            return await result.current.analyzeTone('Sample text');
        });

        expect(tone).toEqual(mockAnalysisResult.toneAnalysis);
    });

    it('analyzes pacing', async () => {
        const { result } = renderHook(() => useTextAnalysis(), { wrapper });

        const pacing = await act(async () => {
            return await result.current.analyzePacing('Sample text');
        });

        expect(pacing).toEqual(mockAnalysisResult.pacingAnalysis);
    });

    it('classifies genre', async () => {
        const { result } = renderHook(() => useTextAnalysis(), { wrapper });

        const genre = await act(async () => {
            return await result.current.classifyGenre('Sample text');
        });

        expect(genre).toEqual(mockAnalysisResult.genreClassification);
    });

    it('analyzes writing style', async () => {
        const { result } = renderHook(() => useTextAnalysis(), { wrapper });

        const style = await act(async () => {
            return await result.current.analyzeWritingStyle('Sample text');
        });

        expect(style).toEqual(mockAnalysisResult.writingStyle);
    });

    it('handles individual analysis errors', async () => {
        const mockError = new Error('Analysis failed');
        (TextAnalyzer as jest.Mock).mockImplementation(() => ({
            calculateStyleMetrics: jest.fn().mockRejectedValue(mockError),
            calculateReadability: jest.fn().mockRejectedValue(mockError),
            analyzeTone: jest.fn().mockRejectedValue(mockError),
            analyzePacing: jest.fn().mockRejectedValue(mockError),
            classifyGenre: jest.fn().mockRejectedValue(mockError),
            analyzeWritingStyle: jest.fn().mockRejectedValue(mockError)
        }));

        const { result } = renderHook(() => useTextAnalysis(), { wrapper });

        await act(async () => {
            try {
                await result.current.calculateStyleMetrics('Sample text');
            } catch (error) {
                expect(error.message).toBe('An error occurred calculating style metrics');
            }
        });

        await act(async () => {
            try {
                await result.current.calculateReadability('Sample text');
            } catch (error) {
                expect(error.message).toBe('An error occurred calculating readability');
            }
        });

        await act(async () => {
            try {
                await result.current.analyzeTone('Sample text');
            } catch (error) {
                expect(error.message).toBe('An error occurred analyzing tone');
            }
        });

        await act(async () => {
            try {
                await result.current.analyzePacing('Sample text');
            } catch (error) {
                expect(error.message).toBe('An error occurred analyzing pacing');
            }
        });

        await act(async () => {
            try {
                await result.current.classifyGenre('Sample text');
            } catch (error) {
                expect(error.message).toBe('An error occurred classifying genre');
            }
        });

        await act(async () => {
            try {
                await result.current.analyzeWritingStyle('Sample text');
            } catch (error) {
                expect(error.message).toBe('An error occurred analyzing writing style');
            }
        });
    });
}); 