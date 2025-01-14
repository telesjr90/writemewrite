import { render, screen } from '@testing-library/react';
import { Character, Relationship } from '../../types';
import { CharacterNetwork } from './CharacterNetwork';

// Mock vis-network
jest.mock('vis-network', () => ({
  Network: jest.fn().mockImplementation(() => ({
    on: jest.fn(),
    destroy: jest.fn()
  }))
}));

const mockCharacters: Character[] = [
  {
    id: '1',
    name: 'John Doe',
    description: 'Main character',
    role: 'Protagonist',
    type: 'main',
    relationships: [],
    attributes: {
      strength: 0,
      intelligence: 0,
      charisma: 0
    },
    arc: {
      startingPoint: 'beginning',
      endingPoint: 'end',
      progression: []
    }
  },
  {
    id: '2',
    name: 'Jane Smith',
    description: 'Supporting character',
    role: 'Mentor',
    type: 'supporting',
    relationships: [],
    attributes: {
      strength: 0,
      intelligence: 0,
      charisma: 0
    },
    arc: {
      startingPoint: 'beginning',
      endingPoint: 'end',
      progression: []
    }
  }
];

const mockRelationships: Relationship[] = [
  {
    type: 'mentor',
    strength: 0.8,
    description: 'Mentorship relationship',
    characterId: '2'
  }
];

describe('CharacterNetwork', () => {
  const mockOnCharacterSelect = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders without crashing', () => {
    render(
      <CharacterNetwork
        characters={mockCharacters}
        relationships={mockRelationships}
        onCharacterSelect={mockOnCharacterSelect}
      />
    );

    expect(screen.getByTestId('character-network')).toBeInTheDocument();
  });

  it('applies custom dimensions when provided', () => {
    const customHeight = '800px';
    const customWidth = '50%';

    render(
      <CharacterNetwork
        characters={mockCharacters}
        relationships={mockRelationships}
        height={customHeight}
        width={customWidth}
      />
    );

    const networkContainer = screen.getByTestId('character-network');
    expect(networkContainer).toHaveStyle({
      height: customHeight,
      width: customWidth
    });
  });

  it('creates network with correct data', () => {
    const { Network } = require('vis-network');
    render(
      <CharacterNetwork
        characters={mockCharacters}
        relationships={mockRelationships}
        onCharacterSelect={mockOnCharacterSelect}
      />
    );

    expect(Network).toHaveBeenCalledWith(
      expect.any(HTMLDivElement),
      expect.objectContaining({
        nodes: expect.any(Object),
        edges: expect.any(Object)
      }),
      expect.any(Object)
    );
  });

  it('cleans up network on unmount', () => {
    const { unmount } = render(
      <CharacterNetwork
        characters={mockCharacters}
        relationships={mockRelationships}
      />
    );

    const { Network } = require('vis-network');
    const mockNetwork = Network.mock.results[0].value;

    unmount();

    expect(mockNetwork.destroy).toHaveBeenCalled();
  });
});
