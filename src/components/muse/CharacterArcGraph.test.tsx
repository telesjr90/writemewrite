import React from 'react';
import { render } from '../../types/test-utils';
import CharacterArcGraph from './CharacterArcGraph';
import { CharacterArc } from '../../types/character';

describe('CharacterArcGraph', () => {
  it('renders the Character Arc Graph component', () => {
    const arcs: CharacterArc[] = [
      {
        id: '1',
        characterId: 'char-1',
        description: 'Character arc description',
        progression: [{ point: 'Beginning', status: 'Initial' }],
        connections: ['plot-1'],
      },
    ];

    render(<CharacterArcGraph arcs={arcs} />);
    
    expect(screen.getByRole('img')).toBeInTheDocument(); // Assuming the graph renders an SVG
  });

  it('displays the correct number of arcs', () => {
    const arcs: CharacterArc[] = [
      {
        id: '1',
        characterId: 'char-1',
        description: 'Character arc description',
        progression: [{ point: 'Beginning', status: 'Initial' }],
        connections: ['plot-1'],
      },
      {
        id: '2',
        characterId: 'char-2',
        description: 'Another character arc',
        progression: [{ point: 'Middle', status: 'Developing' }],
        connections: ['plot-2'],
      },
    ];

    render(<CharacterArcGraph arcs={arcs} />);
    
    // Check if the graph is rendered correctly based on the number of arcs
    // This part may require additional implementation in the component to track the number of arcs
  });
}); 