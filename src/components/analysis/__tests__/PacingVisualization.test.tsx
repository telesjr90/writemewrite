import React from 'react';
import { render, screen } from '@testing-library/react';
import { PacingVisualization } from '../PacingVisualization';

describe('PacingVisualization', () => {
    const mockPacingAnalysis = {
        id: '4',
        segments: [
            {
                type: 'action',
                paceScore: 0.8,
                intensity: 0.9,
                length: 100,
                position: { start: 0, end: 100 }
            },
            {
                type: 'dialogue',
                paceScore: 0.6,
                intensity: 0.7,
                length: 150,
                position: { start: 101, end: 250 }
            },
            {
                type: 'description',
                paceScore: 0.4,
                intensity: 0.5,
                length: 200,
                position: { start: 251, end: 450 }
            }
        ],
        overall: {
            rating: 'balanced',
            averagePace: 0.6,
            variability: 0.2,
            suggestions: ['Consider adding more action scenes']
        },
        transitions: [
            {
                from: 'action',
                to: 'dialogue',
                smoothness: 0.8
            }
        ]
    };

    it('renders without crashing', () => {
        render(
            <PacingVisualization
                analysis={mockPacingAnalysis}
            />
        );
        expect(screen.getByText('Pacing Analysis')).toBeInTheDocument();
    });

    it('renders with custom dimensions', () => {
        const customWidth = 800;
        const customHeight = 600;
        
        const { container } = render(
            <PacingVisualization
                analysis={mockPacingAnalysis}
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
            <PacingVisualization
                analysis={mockPacingAnalysis}
            />
        );

        expect(screen.getByText('Text Position')).toBeInTheDocument();
        expect(screen.getByText('Pacing Intensity')).toBeInTheDocument();
    });

    it('renders legend with all segment types', () => {
        render(
            <PacingVisualization
                analysis={mockPacingAnalysis}
            />
        );

        expect(screen.getByText('Action')).toBeInTheDocument();
        expect(screen.getByText('Dialogue')).toBeInTheDocument();
        expect(screen.getByText('Description')).toBeInTheDocument();
        expect(screen.getByText('Exposition')).toBeInTheDocument();
    });

    it('renders overall pacing indicator', () => {
        render(
            <PacingVisualization
                analysis={mockPacingAnalysis}
            />
        );

        expect(screen.getByText('Balanced Pace')).toBeInTheDocument();
    });

    it('updates when props change', () => {
        const { rerender } = render(
            <PacingVisualization
                analysis={mockPacingAnalysis}
            />
        );

        const updatedAnalysis = {
            ...mockPacingAnalysis,
            overall: {
                ...mockPacingAnalysis.overall,
                rating: 'fast'
            }
        };

        rerender(
            <PacingVisualization
                analysis={updatedAnalysis}
            />
        );

        // The D3 visualization should be updated, but since we can't directly
        // test D3 elements easily, we verify that the component re-renders
        expect(screen.getByText('Fast Pace')).toBeInTheDocument();
    });

    it('handles empty segment data gracefully', () => {
        const emptyAnalysis = {
            ...mockPacingAnalysis,
            segments: []
        };

        render(
            <PacingVisualization
                analysis={emptyAnalysis}
            />
        );

        expect(screen.getByText('Pacing Analysis')).toBeInTheDocument();
    });

    // Test tooltip behavior would typically be done with user events,
    // but since D3 tooltips are handled outside React's event system,
    // we'd need to use more complex testing strategies or end-to-end tests
}); 