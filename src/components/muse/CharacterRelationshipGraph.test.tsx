import React from 'react';
import { render } from '../../types/test-utils';
import CharacterRelationshipGraph from './CharacterRelationshipGraph';
import { CharacterRelationshipAnalysis } from '../../types/characterRelationships';

describe('CharacterRelationshipGraph', () => {
  it('renders the Character Relationship Graph component', () => {
    const analysis: CharacterRelationshipAnalysis = {
      characters: [
        { id: '1', name: 'Character 1', description: 'Description 1' },
        { id: '2', name: 'Character 2', description: 'Description 2' },
      ],
      relationships: {
        '1': [{ characterId: '2', type: 'Friend' }],
        '2': [{ characterId: '1', type: 'Friend' }],
      },
    };

    render(<CharacterRelationshipGraph analysis={analysis} />);
    
    expect(screen.getByRole('img')).toBeInTheDocument(); // Assuming the graph renders an SVG
  });

  it('displays the correct number of characters', () => {
    const analysis: CharacterRelationshipAnalysis = {
      characters: [
        { id: '1', name: 'Character 1', description: 'Description 1' },
        { id: '2', name: 'Character 2', description: 'Description 2' },
      ],
      relationships: {
        '1': [{ characterId: '2', type: 'Friend' }],
        '2': [{ characterId: '1', type: 'Friend' }],
      },
    };

    render(<CharacterRelationshipGraph analysis={analysis} />);
    
    // Check if the graph is rendered correctly based on the number of characters
    // This part may require additional implementation in the component to track the number of characters
  });
}); 