import { fireEvent, render, screen } from '@testing-library/react';
import { Character } from '../../types';
import { CharacterListItem } from './CharacterListItem';

const mockCharacter: Character = {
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
};

describe('CharacterListItem', () => {
  const mockOnClick = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders character information correctly', () => {
    render(
      <CharacterListItem
        character={mockCharacter}
        isSelected={false}
        onClick={mockOnClick}
      />
    );

    expect(screen.getByText('John Doe')).toBeInTheDocument();
    expect(screen.getByText('Protagonist')).toBeInTheDocument();
    expect(screen.getByText('A test character')).toBeInTheDocument();
  });

  it('applies selected class when isSelected is true', () => {
    render(
      <CharacterListItem
        character={mockCharacter}
        isSelected={true}
        onClick={mockOnClick}
      />
    );

    const listItem = screen.getByTestId('character-list-item');
    expect(listItem).toHaveClass('selected');
  });

  it('does not apply selected class when isSelected is false', () => {
    render(
      <CharacterListItem
        character={mockCharacter}
        isSelected={false}
        onClick={mockOnClick}
      />
    );

    const listItem = screen.getByTestId('character-list-item');
    expect(listItem).not.toHaveClass('selected');
  });

  it('calls onClick when clicked', () => {
    render(
      <CharacterListItem
        character={mockCharacter}
        isSelected={false}
        onClick={mockOnClick}
      />
    );

    fireEvent.click(screen.getByTestId('character-list-item'));
    expect(mockOnClick).toHaveBeenCalled();
  });
});
