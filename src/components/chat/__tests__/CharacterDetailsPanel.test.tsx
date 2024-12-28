import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { CharacterDetailsPanel } from '../CharacterDetailsPanel';
import { createCharacterWithRelationships } from '../../../tests/utils/relationshipHelpers';

describe('CharacterDetailsPanel', () => {
    const mockCharacter = createCharacterWithRelationships('char1', []);
    mockCharacter.description = 'A test character description';
    mockCharacter.arc.progression = ['Started journey', 'Faced challenge', 'Overcame obstacle'];

    const defaultProps = {
        character: mockCharacter,
        onClose: jest.fn()
    };

    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('renders character basic information', () => {
        render(<CharacterDetailsPanel {...defaultProps} />);
        
        expect(screen.getByText(mockCharacter.name)).toBeInTheDocument();
        expect(screen.getByText(mockCharacter.type)).toBeInTheDocument();
        expect(screen.getByText(mockCharacter.description!)).toBeInTheDocument();
    });

    it('renders character attributes with correct percentages', () => {
        render(<CharacterDetailsPanel {...defaultProps} />);
        
        Object.entries(mockCharacter.attributes).forEach(([key, value]) => {
            expect(screen.getByText(`${key}:`)).toBeInTheDocument();
            expect(screen.getByText(`${(value * 100).toFixed(0)}%`)).toBeInTheDocument();
        });
    });

    it('renders character arc information', () => {
        render(<CharacterDetailsPanel {...defaultProps} />);
        
        expect(screen.getByText(mockCharacter.arc.startingPoint)).toBeInTheDocument();
        expect(screen.getByText(mockCharacter.arc.endingPoint)).toBeInTheDocument();
        
        mockCharacter.arc.progression.forEach(point => {
            expect(screen.getByText(point)).toBeInTheDocument();
        });
    });

    it('renders relationships section', () => {
        const relationshipCharacter = createCharacterWithRelationships('char2', []);
        mockCharacter.relationships = [
            {
                characterId: relationshipCharacter.id,
                type: 'ally',
                strength: 0.8,
                description: 'Strong alliance'
            }
        ];

        render(<CharacterDetailsPanel {...defaultProps} />);
        
        expect(screen.getByText('ally')).toBeInTheDocument();
        expect(screen.getByText('80%')).toBeInTheDocument();
    });

    it('calls onClose when close button is clicked', () => {
        render(<CharacterDetailsPanel {...defaultProps} />);
        
        const closeButton = screen.getByLabelText('Close character details');
        fireEvent.click(closeButton);
        
        expect(defaultProps.onClose).toHaveBeenCalled();
    });

    it('does not render close button when onClose is not provided', () => {
        const { onClose, ...propsWithoutClose } = defaultProps;
        render(<CharacterDetailsPanel {...propsWithoutClose} />);
        
        expect(screen.queryByLabelText('Close character details')).not.toBeInTheDocument();
    });
}); 