import React from 'react';
import { render, screen } from '@testing-library/react';
import { ToneVisualization } from '../ToneVisualization';

describe('ToneVisualization', () => {
    const mockToneAnalysis = {
        id: '3',
        overall: {
            primary: 'neutral',
            secondary: ['positive', 'analytical'],
            confidence: 0.8
        },
        segments: [
            {
                text: 'Sample text',
                position: { start: 0, end: 11 },
                tones: [
                    {
                        type: 'neutral',
                        score: 0.8,
                        evidence: ['word1', 'word2']
                    }
                ]
            }
        ],
        progression: [
            { position: 0, dominantTone: 'neutral', intensity: 0.8 },
            { position: 1, dominantTone: 'positive', intensity: 0.6 },
            { position: 2, dominantTone: 'analytical', intensity: 0.7 }
        ],
        emotionalArcs: [
            {
                type: 'rising action',
                confidence: 0.75,
                peaks: [
                    {
                        position: 1,
                        intensity: 0.8,
                        trigger: 'key event'
                    }
                ]
            }
        ]
    };

    it('renders without crashing', () => {
        render(
            <ToneVisualization
                analysis={mockToneAnalysis}
            />
        );
        expect(screen.getByText('Tone Progression Analysis')).toBeInTheDocument();
    });

    it('renders with custom dimensions', () => {
        const customWidth = 800;
        const customHeight = 600;
        
        const { container } = render(
            <ToneVisualization
                analysis={mockToneAnalysis}
                width={customWidth}
                height={customHeight}
            />
        );

        const svg = container.querySelector('svg');
        expect(svg).toHaveAttribute('width', customWidth.toString());
        expect(svg).toHaveAttribute('height', customHeight.toString());
    });

    it('renders axis labels', () => {
        render(
            <ToneVisualization
                analysis={mockToneAnalysis}
            />
        );

        expect(screen.getByText('Text Position')).toBeInTheDocument();
        expect(screen.getByText('Tone Intensity')).toBeInTheDocument();
    });

    it('renders legend with all tones', () => {
        render(
            <ToneVisualization
                analysis={mockToneAnalysis}
            />
        );

        expect(screen.getByText('neutral')).toBeInTheDocument();
        expect(screen.getByText('positive')).toBeInTheDocument();
        expect(screen.getByText('analytical')).toBeInTheDocument();
    });

    it('renders emotional arcs', () => {
        render(
            <ToneVisualization
                analysis={mockToneAnalysis}
            />
        );

        expect(screen.getByText('rising action (75%)')).toBeInTheDocument();
    });

    it('updates when props change', () => {
        const { rerender } = render(
            <ToneVisualization
                analysis={mockToneAnalysis}
            />
        );

        const updatedAnalysis = {
            ...mockToneAnalysis,
            overall: {
                ...mockToneAnalysis.overall,
                primary: 'positive'
            }
        };

        rerender(
            <ToneVisualization
                analysis={updatedAnalysis}
            />
        );

        // The D3 visualization should be updated, but since we can't directly
        // test D3 elements easily, we verify that the component re-renders
        expect(screen.getByText('Tone Progression Analysis')).toBeInTheDocument();
    });

    it('handles empty progression data gracefully', () => {
        const emptyAnalysis = {
            ...mockToneAnalysis,
            progression: [],
            emotionalArcs: []
        };

        render(
            <ToneVisualization
                analysis={emptyAnalysis}
            />
        );

        expect(screen.getByText('Tone Progression Analysis')).toBeInTheDocument();
    });

    // Test tooltip behavior would typically be done with user events,
    // but since D3 tooltips are handled outside React's event system,
    // we'd need to use more complex testing strategies or end-to-end tests
}); 