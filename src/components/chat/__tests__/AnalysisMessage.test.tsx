import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { AnalysisMessage } from '../AnalysisMessage';
import type { CharacterNode } from '../../../types/character';
import type { CharacterTrait, Relationship } from '../../../types/analysis';

describe('AnalysisMessage', () => {
    const mockDetectedEntities = {
        characters: [
            {
                id: 'char1',
                name: 'Character 1',
                type: 'protagonist',
                connections: []
            }
        ],
        traits: [
            {
                name: 'Brave',
                category: 'personality',
                initialValue: 0.8,
                finalValue: 0.8,
                confidence: 0.8
            }
        ],
        relationships: [
            {
                targetId: 'char2',
                type: 'friend',
                strength: 0.7,
                confidence: 0.8,
                evolution: []
            }
        ]
    };

    const mockOnConfirm = vi.fn();

    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('renders detected entities correctly', () => {
        render(
            <AnalysisMessage
                detectedEntities={mockDetectedEntities}
                onConfirm={mockOnConfirm}
            />
        );

        expect(screen.getByText('Character 1')).toBeInTheDocument();
        expect(screen.getByText('Brave')).toBeInTheDocument();
        expect(screen.getByText(/friend/i)).toBeInTheDocument();
    });

    it('calls onConfirm with true when confirmed', () => {
        render(
            <AnalysisMessage
                detectedEntities={mockDetectedEntities}
                onConfirm={mockOnConfirm}
            />
        );

        const confirmButton = screen.getByRole('button', { name: /confirm/i });
        fireEvent.click(confirmButton);

        expect(mockOnConfirm).toHaveBeenCalledWith(true);
    });

    it('calls onConfirm with false when rejected', () => {
        render(
            <AnalysisMessage
                detectedEntities={mockDetectedEntities}
                onConfirm={mockOnConfirm}
            />
        );

        const rejectButton = screen.getByRole('button', { name: /reject/i });
        fireEvent.click(rejectButton);

        expect(mockOnConfirm).toHaveBeenCalledWith(false);
    });

    it('handles empty detected entities', () => {
        const emptyEntities = {
            characters: [],
            traits: [],
            relationships: []
        };

        render(
            <AnalysisMessage
                detectedEntities={emptyEntities}
                onConfirm={mockOnConfirm}
            />
        );

        expect(screen.getByText(/no characters detected/i)).toBeInTheDocument();
        expect(screen.getByText(/no traits detected/i)).toBeInTheDocument();
        expect(screen.getByText(/no relationships detected/i)).toBeInTheDocument();
    });

    it('displays confidence levels for traits', () => {
        render(
            <AnalysisMessage
                detectedEntities={mockDetectedEntities}
                onConfirm={mockOnConfirm}
            />
        );

        expect(screen.getByText(/80%/)).toBeInTheDocument();
    });

    it('shows relationship strengths', () => {
        render(
            <AnalysisMessage
                detectedEntities={mockDetectedEntities}
                onConfirm={mockOnConfirm}
            />
        );

        expect(screen.getByText(/70%/)).toBeInTheDocument();
    });
}); 