import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { AnalysisContent } from '../AnalysisContent';
import { generateMockAnalysisResponse } from '../../../tests/utils/mockDataGenerators';

describe('AnalysisContent', () => {
    const mockAnalysis = generateMockAnalysisResponse();
    const defaultProps = {
        analysis: mockAnalysis,
        onConfirm: jest.fn()
    };

    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('renders basic statistics correctly', () => {
        render(<AnalysisContent {...defaultProps} />);

        expect(screen.getByText('Basic Statistics')).toBeInTheDocument();
        expect(screen.getByText(`${mockAnalysis.textAnalysis.wordCount}`)).toBeInTheDocument();
        expect(screen.getByText(`${mockAnalysis.textAnalysis.charCount}`)).toBeInTheDocument();
        expect(screen.getByText(`${mockAnalysis.textAnalysis.readingTime} min`)).toBeInTheDocument();
        expect(screen.getByText(`${mockAnalysis.textAnalysis.paragraphCount}`)).toBeInTheDocument();
    });

    it('renders characters section correctly', () => {
        render(<AnalysisContent {...defaultProps} />);

        mockAnalysis.narrativeAnalysis.characters.forEach(character => {
            expect(screen.getByText(character.name)).toBeInTheDocument();
            expect(screen.getByText(character.type)).toBeInTheDocument();
            if (character.description) {
                expect(screen.getByText(character.description)).toBeInTheDocument();
            }
        });
    });

    it('renders themes section correctly', () => {
        render(<AnalysisContent {...defaultProps} />);

        mockAnalysis.narrativeAnalysis.themes.forEach(theme => {
            expect(screen.getByText(theme.name)).toBeInTheDocument();
            expect(screen.getByText(`Strength: ${(theme.strength * 100).toFixed(0)}%`)).toBeInTheDocument();
        });
    });

    it('renders plot points section correctly', () => {
        render(<AnalysisContent {...defaultProps} />);

        mockAnalysis.narrativeAnalysis.plotPoints.forEach(point => {
            expect(screen.getByText(point.description)).toBeInTheDocument();
            expect(screen.getByText(`Importance: ${(point.importance * 100).toFixed(0)}%`)).toBeInTheDocument();
        });
    });

    it('displays confidence score correctly', () => {
        render(<AnalysisContent {...defaultProps} />);

        expect(screen.getByText(`Confidence: ${(mockAnalysis.metadata.confidence * 100).toFixed(0)}%`)).toBeInTheDocument();
    });

    it('handles confirmation actions correctly', () => {
        render(<AnalysisContent {...defaultProps} />);

        const confirmButton = screen.getByLabelText('Confirm Analysis');
        const rejectButton = screen.getByLabelText('Reject Analysis');

        fireEvent.click(confirmButton);
        expect(defaultProps.onConfirm).toHaveBeenCalledWith(true);

        fireEvent.click(rejectButton);
        expect(defaultProps.onConfirm).toHaveBeenCalledWith(false);
    });

    it('does not render confirmation buttons when onConfirm is not provided', () => {
        const { onConfirm, ...propsWithoutConfirm } = defaultProps;
        render(<AnalysisContent {...propsWithoutConfirm} />);

        expect(screen.queryByLabelText('Confirm Analysis')).not.toBeInTheDocument();
        expect(screen.queryByLabelText('Reject Analysis')).not.toBeInTheDocument();
    });

    it('handles empty data gracefully', () => {
        const emptyAnalysis = {
            ...mockAnalysis,
            narrativeAnalysis: {
                ...mockAnalysis.narrativeAnalysis,
                characters: [],
                themes: [],
                plotPoints: []
            }
        };

        render(<AnalysisContent analysis={emptyAnalysis} />);

        expect(screen.getByText('Characters')).toBeInTheDocument();
        expect(screen.getByText('Themes')).toBeInTheDocument();
        expect(screen.getByText('Plot Points')).toBeInTheDocument();
    });

    it('updates when analysis data changes', () => {
        const { rerender } = render(<AnalysisContent {...defaultProps} />);

        const newAnalysis = generateMockAnalysisResponse();
        rerender(<AnalysisContent analysis={newAnalysis} onConfirm={defaultProps.onConfirm} />);

        expect(screen.getByText(`${newAnalysis.textAnalysis.wordCount}`)).toBeInTheDocument();
    });
}); 