import { fireEvent, render, screen } from '@testing-library/react';
import { Character } from '../../types';
import { CharacterList } from './CharacterList';

const mockCharacters: Character[] = [
  {
    id: '1',
    name: 'John Doe',
    description: 'A test character',
    role: 'protagonist',
    type: 'main',
    traits: ['brave', 'intelligent'],
    importance: 5,
    relationships: [],
    attributes: {
      strength: 8,
      intelligence: 7,
      charisma: 6
    },
    arc: {
      startingPoint: 'beginning',
      endingPoint: 'end',
      progression: ['start', 'middle', 'end']
    }
  },
  {
    id: '2',
    name: 'Jane Smith',
    description: 'Another test character',
    role: 'antagonist',
    type: 'main',
    traits: ['cunning', 'ambitious'],
    importance: 5,
    relationships: [],
    attributes: {
      strength: 7,
      intelligence: 8,
      charisma: 7
    },
    arc: {
      startingPoint: 'beginning',
      endingPoint: 'end',
      progression: ['start', 'middle', 'end']
    }
  }
];

describe('CharacterList', () => {
  const mockOnSelectCharacter = jest.fn();
  const mockOnAddCharacter = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders character list correctly', () => {
    render(
      <CharacterList
        characters={mockCharacters}
        onSelectCharacter={mockOnSelectCharacter}
        onAddCharacter={mockOnAddCharacter}
      />
    );

    expect(screen.getByTestId('character-list')).toBeInTheDocument();
    expect(screen.getByText('John Doe')).toBeInTheDocument();
    expect(screen.getByText('Jane Smith')).toBeInTheDocument();
  });

  it('filters characters based on search query', () => {
    render(
      <CharacterList
        characters={mockCharacters}
        onSelectCharacter={mockOnSelectCharacter}
        onAddCharacter={mockOnAddCharacter}
      />
    );

    const searchInput = screen.getByTestId('character-search');
    fireEvent.change(searchInput, { target: { value: 'John' } });

    expect(screen.getByText('John Doe')).toBeInTheDocument();
    expect(screen.queryByText('Jane Smith')).not.toBeInTheDocument();
  });

  it('displays no characters message when list is empty', () => {
    render(
      <CharacterList
        characters={[]}
        onSelectCharacter={mockOnSelectCharacter}
        onAddCharacter={mockOnAddCharacter}
      />
    );

    expect(screen.getByTestId('no-characters')).toBeInTheDocument();
    expect(screen.getByText('No characters found')).toBeInTheDocument();
  });

  it('displays no characters message when search has no results', () => {
    render(
      <CharacterList
        characters={mockCharacters}
        onSelectCharacter={mockOnSelectCharacter}
        onAddCharacter={mockOnAddCharacter}
      />
    );

    const searchInput = screen.getByTestId('character-search');
    fireEvent.change(searchInput, { target: { value: 'xyz' } });

    expect(screen.getByTestId('no-characters')).toBeInTheDocument();
    expect(screen.getByText('No characters found')).toBeInTheDocument();
  });

  it('calls onSelectCharacter when a character is clicked', () => {
    render(
      <CharacterList
        characters={mockCharacters}
        onSelectCharacter={mockOnSelectCharacter}
        onAddCharacter={mockOnAddCharacter}
      />
    );

    fireEvent.click(screen.getByText('John Doe'));
    expect(mockOnSelectCharacter).toHaveBeenCalledWith(mockCharacters[0]);
  });

  it('calls onAddCharacter when add button is clicked', () => {
    render(
      <CharacterList
        characters={mockCharacters}
        onSelectCharacter={mockOnSelectCharacter}
        onAddCharacter={mockOnAddCharacter}
      />
    );

    fireEvent.click(screen.getByTestId('add-character-button'));
    expect(mockOnAddCharacter).toHaveBeenCalled();
  });

  it('highlights selected character', () => {
    render(
      <CharacterList
        characters={mockCharacters}
        selectedCharacterId="1"
        onSelectCharacter={mockOnSelectCharacter}
        onAddCharacter={mockOnAddCharacter}
      />
    );

    const selectedCharacter = screen.getByText('John Doe').closest('[data-testid="character-list-item"]');
    expect(selectedCharacter).toHaveClass('selected');
  });
});
