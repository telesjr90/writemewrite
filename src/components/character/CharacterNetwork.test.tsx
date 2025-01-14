import React from 'react';
import { render, screen, fireEvent } from '../../types/test-utils';
import { CharacterNetwork } from './CharacterNetwork';
import { CharacterNode } from '../../types/character';

const mockCharacters: CharacterNode[] = [
  {
    id: '1',
    name: 'Character 1',
    type: 'major',
    relationships: [
      { targetId: '2', type: 'friend', strength: 4 },
      { targetId: '3', type: 'enemy', strength: 2 }
    ]
  },
  {
    id: '2',
    name: 'Character 2',
    type: 'minor',
    relationships: [
      { targetId: '1', type: 'friend', strength: 4 }
    ]
  },
  {
    id: '3',
    name: 'Character 3',
    type: 'background',
    relationships: [
      { targetId: '1', type: 'enemy', strength: 2 }
    ]
  }
];

describe('CharacterNetwork', () => {
  it('renders the character network', () => {
    render(<CharacterNetwork characters={mockCharacters} />);
    expect(screen.getByText('Character Relationships')).toBeInTheDocument();
    expect(screen.getByTestId('character-network')).toBeInTheDocument();
  });

  it('calls onNodeSelect when a node is clicked', () => {
    const onNodeSelect = jest.fn();
    render(<CharacterNetwork characters={mockCharacters} onNodeSelect={onNodeSelect} />);
    
    // Simulate clicking on the first node
    const node = screen.getByText('Character 1');
    fireEvent.click(node);
    
    expect(onNodeSelect).toHaveBeenCalledWith('1');
  });

  it('updates the graph when characters prop changes', () => {
    const { rerender } = render(<CharacterNetwork characters={mockCharacters} />);
    
    const newCharacters: CharacterNode[] = [
      {
        id: '4',
        name: 'Character 4',
        type: 'major',
        relationships: []
      }
    ];
    
    rerender(<CharacterNetwork characters={newCharacters} />);
    
    expect(screen.getByText('Character 4')).toBeInTheDocument();
  });

  it('filters nodes based on search input', () => {
    render(<CharacterNetwork characters={mockCharacters} />);
    
    const searchInput = screen.getByPlaceholderText('Search characters...');
    fireEvent.change(searchInput, { target: { value: '2' } });
    
    expect(screen.queryByText('Character 1')).not.toBeInTheDocument();
    expect(screen.getByText('Character 2')).toBeInTheDocument();
  });

  it('shows tooltip with character information on hover', () => {
    render(<CharacterNetwork characters={mockCharacters} />);
    
    const node = screen.getByText('Character 1');
    fireEvent.mouseOver(node);
    
    expect(screen.getByText('Character 1')).toBeInTheDocument();
    expect(screen.getByText('Type: major')).toBeInTheDocument();
    expect(screen.getByText('Relationships: friend, enemy')).toBeInTheDocument();
    
    fireEvent.mouseOut(node);
    expect(screen.queryByText('Character 1')).not.toBeInTheDocument();
  });
}); 