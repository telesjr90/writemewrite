import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { CharacterRelationships } from '../CharacterRelationships';
import { createCharacterWithRelationships, createTestRelationship } from '../../../tests/utils/relationshipHelpers';

describe('CharacterRelationships', () => {
    const character1 = createCharacterWithRelationships('char1');
    const character2 = createCharacterWithRelationships('char2');
    const relationship = createTestRelationship('char1', 'char2');

    character1.relationships.push(relationship);
    character2.relationships.push({
        ...relationship,
        characterId: 'char1'
    });

    const defaultProps = {
        characters: [character1, character2],
        onNodeClick: jest.fn(),
        onRelationshipClick: jest.fn()
    };

    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('renders character nodes', () => {
        render(<CharacterRelationships {...defaultProps} />);
        
        expect(screen.getByText(character1.name)).toBeInTheDocument();
        expect(screen.getByText(character2.name)).toBeInTheDocument();
    });

    it('handles node clicks', () => {
        render(<CharacterRelationships {...defaultProps} />);
        
        const node = screen.getByText(character1.name);
        fireEvent.click(node);
        
        expect(defaultProps.onNodeClick).toHaveBeenCalledWith(character1);
    });

    it('handles relationship clicks', () => {
        render(<CharacterRelationships {...defaultProps} />);
        
        const relationshipElement = screen.getByTestId(`relationship-${character1.id}-${character2.id}`);
        fireEvent.click(relationshipElement);
        
        expect(defaultProps.onRelationshipClick).toHaveBeenCalledWith(character1, character2);
    });
}); 