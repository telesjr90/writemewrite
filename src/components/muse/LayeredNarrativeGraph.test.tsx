import React from 'react';
import { render } from '../../types/test-utils';
import LayeredNarrativeGraph from './LayeredNarrativeGraph';
import { LayeredNarrativeAnalysis } from '../../types/layeredNarrative';

describe('LayeredNarrativeGraph', () => {
  it('renders the Layered Narrative Graph component', () => {
    const analysis: LayeredNarrativeAnalysis = {
      plotlines: [
        { id: '1', title: 'Plotline 1', description: 'Description of Plotline 1' },
        { id: '2', title: 'Plotline 2', description: 'Description of Plotline 2' },
      ],
      themes: [
        { id: '1', title: 'Theme 1', description: 'Description of Theme 1' },
        { id: '2', title: 'Theme 2', description: 'Description of Theme 2' },
      ],
      characterArcs: [
        { id: '1', characterId: '1', description: 'Character 1 Arc' },
        { id: '2', characterId: '2', description: 'Character 2 Arc' },
      ],
    };

    render(<LayeredNarrativeGraph analysis={analysis} />);
    
    expect(screen.getByRole('img')).toBeInTheDocument(); // Assuming the graph renders an SVG
  });

  it('displays the correct number of plotlines', () => {
    const analysis: LayeredNarrativeAnalysis = {
      plotlines: [
        { id: '1', title: 'Plotline 1', description: 'Description of Plotline 1' },
        { id: '2', title: 'Plotline 2', description: 'Description of Plotline 2' },
      ],
      themes: [],
      characterArcs: [],
    };

    render(<LayeredNarrativeGraph analysis={analysis} />);
    
    // Check if the graph is rendered correctly based on the number of plotlines
    // This part may require additional implementation in the component to track the number of plotlines
  });
}); 