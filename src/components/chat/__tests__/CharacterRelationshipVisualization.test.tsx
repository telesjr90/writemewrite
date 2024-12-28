import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { CharacterRelationships } from '../CharacterRelationships';
import { createCharacterWithRelationships, createTestRelationship } from '../../../tests/utils/relationshipHelpers';

describe('CharacterRelationshipVisualization', () => {
    const mockCharacter1 = createCharacterWithRelationships('char1', []);
    const mockCharacter2 = createCharacterWithRelationships('char2', []);
    const mockRelationship = createTestRelationship('char1', 'char2', 'ally', 0.8);

    mockCharacter1.relationships = [mockRelationship];
    mockCharacter2.relationships = [{
        ...mockRelationship,
        characterId: 'char1'
    }];

    const defaultProps = {
        characters: [mockCharacter1, mockCharacter2],
        onNodeClick: jest.fn(),
        onRelationshipClick: jest.fn()
    };

    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('renders the SVG container', () => {
        render(<CharacterRelationships {...defaultProps} />);
        const svg = document.querySelector('svg');
        expect(svg).toBeInTheDocument();
    });

    it('renders character nodes with correct names', () => {
        render(<CharacterRelationships {...defaultProps} />);
        expect(screen.getByText(mockCharacter1.name)).toBeInTheDocument();
        expect(screen.getByText(mockCharacter2.name)).toBeInTheDocument();
    });

    it('calls onNodeClick when a character node is clicked', () => {
        render(<CharacterRelationships {...defaultProps} />);
        const node = screen.getByText(mockCharacter1.name);
        fireEvent.click(node);
        expect(defaultProps.onNodeClick).toHaveBeenCalledWith(mockCharacter1);
    });

    it('calls onRelationshipClick when a relationship line is clicked', () => {
        render(<CharacterRelationships {...defaultProps} />);
        const relationship = document.querySelector(`[data-testid="relationship-${mockCharacter1.id}-${mockCharacter2.id}"]`);
        expect(relationship).toBeInTheDocument();
        fireEvent.click(relationship!);
        expect(defaultProps.onRelationshipClick).toHaveBeenCalledWith(mockCharacter1, mockCharacter2);
    });

    it('updates visualization when characters change', () => {
        const { rerender } = render(<CharacterRelationships {...defaultProps} />);
        
        const newCharacter = createCharacterWithRelationships('char3', []);
        rerender(<CharacterRelationships 
            {...defaultProps} 
            characters={[...defaultProps.characters, newCharacter]} 
        />);
        
        expect(screen.getByText(newCharacter.name)).toBeInTheDocument();
    });
}); 