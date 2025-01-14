import { render, screen } from '@testing-library/react';
import React from 'react';
import { CharacterNetwork } from '../CharacterNetwork';

// Mock ForceGraph2D component since it uses WebGL
jest.mock('react-force-graph', () => ({
  ForceGraph2D: () => <div data-testid="mock-force-graph">Force Graph</div>,
}));

const mockData = {
  id: 'test-network',
  data: {
    characters: [
      { id: 'char1', name: 'Character 1', importance: 0.8 },
      { id: 'char2', name: 'Character 2', importance: 0.6 },
    ],
    relationships: [
      { source: 'char1', target: 'char2', strength: 0.7 },
    ],
  },
  metadata: {
    source: 'test',
  },
};

describe('CharacterNetwork', () => {
  it('renders with loading state', () => {
    render(
      <CharacterNetwork
        data={mockData}
        isLoading={true}
      />
    );

    expect(screen.getAllByTestId(/skeleton/i)).toHaveLength(3);
  });

  it('renders with error state', () => {
    render(
      <CharacterNetwork
        data={mockData}
        error="Test error message"
      />
    );

    expect(screen.getByText('Test error message')).toBeInTheDocument();
  });

  it('renders force graph with correct data', () => {
    render(
      <CharacterNetwork
        data={mockData}
      />
    );

    expect(screen.getByTestId('mock-force-graph')).toBeInTheDocument();
    expect(screen.getByText('Character Relationship Network')).toBeInTheDocument();
  });

  it('renders with correct dimensions', () => {
    render(
      <CharacterNetwork
        data={mockData}
      />
    );

    const container = screen.getByTestId('visualization-character-network');
    expect(container.parentElement).toHaveStyle({ height: '400px', width: '100%' });
  });

  it('applies accessibility attributes', () => {
    render(
      <CharacterNetwork
        data={mockData}
      />
    );

    const visualization = screen.getByTestId('visualization-character-network');
    expect(visualization).toHaveAttribute('role', 'img');
    expect(visualization).toHaveAttribute('aria-label', 'character-network visualization for Character Relationship Network');
  });
});
