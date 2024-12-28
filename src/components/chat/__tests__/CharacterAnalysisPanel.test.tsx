import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { CharacterAnalysisPanel } from '../CharacterAnalysisPanel';
import { createCharacterWithRelationships, createTestRelationship } from '../../../tests/utils/relationshipHelpers';

describe('CharacterAnalysisPanel', () => {
    const mockCharacter1 = createCharacterWithRelationships('char1', []);
    const mockCharacter2 = createCharacterWithRelationships('char2', []);
    const mockRelationship = createTestRelationship('char1', 'char2', 'ally', 0.8);

    mockCharacter1.relationships = [mockRelationship];
    mockCharacter2.relationships = [{
        ...mockRelationship,
        characterId: 'char1'
    }];

    const characters = [mockCharacter1, mockCharacter2];

    it('renders the character relationship visualization', () => {
        render(<CharacterAnalysisPanel characters={characters} />);
        expect(screen.getByLabelText('Character relationship visualization')).toBeInTheDocument();
    });

    it('shows character details when a character is selected', () => {
        render(<CharacterAnalysisPanel characters={characters} />);
        
        // Find and click the character node
        const characterNode = screen.getByText(mockCharacter1.name);
        fireEvent.click(characterNode);

        // Check if character details are shown
        expect(screen.getByText('Attributes')).toBeInTheDocument();
        expect(screen.getByText('Character Arc')).toBeInTheDocument();
    });

    it('shows relationship details when a relationship is selected', () => {
        render(<CharacterAnalysisPanel characters={characters} />);
        
        // Find and click the relationship line
        const relationshipLine = screen.getByTestId(`relationship-${mockCharacter1.id}-${mockCharacter2.id}`);
        fireEvent.click(relationshipLine);

        // Check if relationship details are shown
        expect(screen.getByText('Relationship Details')).toBeInTheDocument();
        expect(screen.getByText('80%')).toBeInTheDocument();
    });

    it('clears selection when close button is clicked', () => {
        render(<CharacterAnalysisPanel characters={characters} />);
        
        // Select a character
        const characterNode = screen.getByText(mockCharacter1.name);
        fireEvent.click(characterNode);

        // Find and click close button
        const closeButton = screen.getByLabelText('Close character details');
        fireEvent.click(closeButton);

        // Check if details are removed
        expect(screen.queryByText('Attributes')).not.toBeInTheDocument();
    });

    it('switches from character to relationship details when relationship is selected', () => {
        render(<CharacterAnalysisPanel characters={characters} />);
        
        // First select a character
        const characterNode = screen.getByText(mockCharacter1.name);
        fireEvent.click(characterNode);
        
        // Then select a relationship
        const relationshipLine = screen.getByTestId(`relationship-${mockCharacter1.id}-${mockCharacter2.id}`);
        fireEvent.click(relationshipLine);

        // Check if character details are hidden and relationship details are shown
        expect(screen.queryByText('Attributes')).not.toBeInTheDocument();
        expect(screen.getByText('Relationship Details')).toBeInTheDocument();
    });
}); 