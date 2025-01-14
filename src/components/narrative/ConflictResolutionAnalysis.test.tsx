import React from 'react';
import { render, screen } from '../../types/test-utils';
import ConflictResolutionAnalysis from './ConflictResolutionAnalysis';
import { CharacterNode } from '../../types/character';

const mockCharacters: CharacterNode[] = [
  {
    id: '1',
    name: 'Character 1',
    type: 'major',
    relationships: []
  },
  {
    id: '2',
    name: 'Character 2',
    type: 'minor',
    relationships: []
  }
];

const mockConflicts = [
  {
    characterId: '1',
    type: 'interpersonal',
    intensity: 5,
    resolution: true
  },
  {
    characterId: '2',
    type: 'plot',
    intensity: 3,
    resolution: false
  },
  {
    characterId: '3', // Unknown character
    type: 'thematic',
    intensity: 4,
    resolution: true
  }
];

describe('ConflictResolutionAnalysis', () => {
  it('renders the conflict resolution analysis table', () => {
    render(<ConflictResolutionAnalysis characters={mockCharacters} conflicts={mockConflicts} />);
    
    expect(screen.getByText('Conflict Resolution Analysis')).toBeInTheDocument();
    expect(screen.getByText('Character')).toBeInTheDocument();
    expect(screen.getByText('Conflict Type')).toBeInTheDocument();
    expect(screen.getByText('Intensity')).toBeInTheDocument();
    expect(screen.getByText('Resolution Status')).toBeInTheDocument();
  });

  it('displays conflicts correctly', () => {
    render(<ConflictResolutionAnalysis characters={mockCharacters} conflicts={mockConflicts} />);
    
    expect(screen.getByText('Character 1')).toBeInTheDocument();
    expect(screen.getByText('interpersonal')).toBeInTheDocument();
    expect(screen.getByText('5')).toBeInTheDocument();
    expect(screen.getByText('Resolved')).toBeInTheDocument();

    expect(screen.getByText('Character 2')).toBeInTheDocument();
    expect(screen.getByText('plot')).toBeInTheDocument();
    expect(screen.getByText('3')).toBeInTheDocument();
    expect(screen.getByText('Unresolved')).toBeInTheDocument();

    expect(screen.getByText('Unknown')).toBeInTheDocument();
    expect(screen.getByText('thematic')).toBeInTheDocument();
    expect(screen.getByText('4')).toBeInTheDocument();
    expect(screen.getByText('Resolved')).toBeInTheDocument();
  });
}); 