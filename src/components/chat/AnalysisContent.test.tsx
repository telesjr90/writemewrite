import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { AnalysisContent } from './AnalysisContent';
import type { AnalysisResult } from '../../types';

describe('AnalysisContent', () => {
    const mockAnalysis: AnalysisResult = {
        textAnalysis: {
            wordCount: 100,
            charCount: 500,
            readingTime: 2,
            paragraphCount: 3
        },
        narrativeAnalysis: {
            characters: [
                {
                    id: 'char1',
                    name: 'Character 1',
                    type: 'Protagonist',
                    description: 'Main character description',
                    relationships: [],
                    attributes: {
                        strength: 7,
                        intelligence: 8,
                        charisma: 6
                    },
                    arc: {
                        startingPoint: 'Beginning state',
                        endingPoint: 'End state',
                        progression: ['Stage 1', 'Stage 2', 'Stage 3']
                    }
                }
            ],
            themes: [
                {
                    id: 'theme1',
                    name: 'Growth',
                    strength: 0.8,
                    description: 'Theme of personal growth'
                },
                {
                    id: 'theme2',
                    name: 'Redemption',
                    strength: 0.7,
                    description: 'Theme of redemption'
                }
            ],
            plotPoints: [
                {
                    id: 'plot1',
                    description: 'Important plot point',
                    importance: 0.9,
                    timestamp: Date.now()
                }
            ]
        },
        metadata: {
            confidence: 0.85,
            timestamp: Date.now(),
            version: '1.0.0'
        }
    };

    const mockOnConfirm = vi.fn();

    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('renders analysis content correctly', () => {
        render(
            <AnalysisContent
                analysis={mockAnalysis}
                onConfirm={mockOnConfirm}
            />
        );

        // Check basic statistics
        expect(screen.getByText('Words:')).toBeInTheDocument();
        expect(screen.getByText('100')).toBeInTheDocument();
        expect(screen.getByText('Characters:')).toBeInTheDocument();
        expect(screen.getByText('500')).toBeInTheDocument();
        expect(screen.getByText('Reading Time:')).toBeInTheDocument();
        expect(screen.getByText('2 min')).toBeInTheDocument();
        expect(screen.getByText('Paragraphs:')).toBeInTheDocument();
        expect(screen.getByText('3')).toBeInTheDocument();

        // Check characters
        expect(screen.getByText('Character 1')).toBeInTheDocument();
        expect(screen.getByText('Protagonist')).toBeInTheDocument();
        expect(screen.getByText('Main character description')).toBeInTheDocument();

        // Check themes
        expect(screen.getByText('Growth')).toBeInTheDocument();
        expect(screen.getByText('Redemption')).toBeInTheDocument();

        // Check plot points
        expect(screen.getByText('Important plot point')).toBeInTheDocument();
        expect(screen.getByText('Importance: 90%')).toBeInTheDocument();

        // Check confidence
        expect(screen.getByText('Confidence: 85%')).toBeInTheDocument();
    });

    it('calls onConfirm with correct parameters when feedback buttons are clicked', () => {
        render(
            <AnalysisContent
                analysis={mockAnalysis}
                onConfirm={mockOnConfirm}
            />
        );

        const confirmButton = screen.getByLabelText('Confirm Analysis');
        const rejectButton = screen.getByLabelText('Reject Analysis');

        fireEvent.click(confirmButton);
        expect(mockOnConfirm).toHaveBeenCalledWith(true);

        fireEvent.click(rejectButton);
        expect(mockOnConfirm).toHaveBeenCalledWith(false);
    });

    it('does not render feedback buttons when onConfirm is not provided', () => {
        render(
            <AnalysisContent
                analysis={mockAnalysis}
            />
        );

        expect(screen.queryByLabelText('Confirm Analysis')).not.toBeInTheDocument();
        expect(screen.queryByLabelText('Reject Analysis')).not.toBeInTheDocument();
    });

    it('handles empty arrays gracefully', () => {
        const minimalAnalysis: AnalysisResult = {
            textAnalysis: {
                wordCount: 0,
                charCount: 0,
                readingTime: 0,
                paragraphCount: 0
            },
            narrativeAnalysis: {
                characters: [],
                themes: [],
                plotPoints: []
            },
            metadata: {
                confidence: 0,
                timestamp: Date.now(),
                version: '1.0.0'
            }
        };

        render(
            <AnalysisContent
                analysis={minimalAnalysis}
            />
        );

        expect(screen.getByText('Characters')).toBeInTheDocument();
        expect(screen.getByText('Themes')).toBeInTheDocument();
        expect(screen.getByText('Plot Points')).toBeInTheDocument();
        expect(screen.getByText('Confidence: 0%')).toBeInTheDocument();
    });
}); 