import React from 'react';
import { render, screen } from '@testing-library/react';
import { CharacterRelationshipStats } from '../CharacterRelationshipStats';
import { createCharacterWithRelationships, createTestRelationship } from '../../../tests/utils/relationshipHelpers';

describe('CharacterRelationshipStats', () => {
    const char1 = createCharacterWithRelationships('char1', []);
    const char2 = createCharacterWithRelationships('char2', []);
    const char3 = createCharacterWithRelationships('char3', []);

    beforeEach(() => {
        // Reset relationships
        char1.relationships = [];
        char2.relationships = [];
        char3.relationships = [];
    });

    it('displays central characters correctly', () => {
        char1.relationships = [
            createTestRelationship('char1', 'char2', 'ally', 0.8),
            createTestRelationship('char1', 'char3', 'ally', 0.7)
        ];

        render(<CharacterRelationshipStats characters={[char1, char2, char3]} />);
        
        expect(screen.getByText(/Central Characters/)).toBeInTheDocument();
        expect(screen.getByText(`${char1.name} (2 connections)`)).toBeInTheDocument();
    });

    it('displays isolated characters correctly', () => {
        char1.relationships = [createTestRelationship('char1', 'char2', 'ally', 0.8)];
        char2.relationships = [createTestRelationship('char2', 'char1', 'ally', 0.8)];
        // char3 has no relationships

        render(<CharacterRelationshipStats characters={[char1, char2, char3]} />);
        
        expect(screen.getByText(/Isolated Characters/)).toBeInTheDocument();
        expect(screen.getByText(char3.name)).toBeInTheDocument();
    });

    it('displays strongest relationships correctly', () => {
        char1.relationships = [
            createTestRelationship('char1', 'char2', 'ally', 0.9),
            createTestRelationship('char1', 'char3', 'rival', 0.3)
        ];

        render(<CharacterRelationshipStats characters={[char1, char2, char3]} />);
        
        expect(screen.getByText(/Strongest Relationships/)).toBeInTheDocument();
        expect(screen.getByText(/90%/)).toBeInTheDocument();
    });

    it('displays network statistics correctly', () => {
        char1.relationships = [
            createTestRelationship('char1', 'char2', 'ally', 0.8),
            createTestRelationship('char1', 'char3', 'ally', 0.6)
        ];

        render(<CharacterRelationshipStats characters={[char1, char2, char3]} />);
        
        expect(screen.getByText(/Network Statistics/)).toBeInTheDocument();
        expect(screen.getByText(/Total Characters: 3/)).toBeInTheDocument();
        expect(screen.getByText(/Total Relationships: 2/)).toBeInTheDocument();
        expect(screen.getByText(/Average Relationship Strength: 70%/)).toBeInTheDocument();
    });
}); 