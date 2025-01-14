import { fireEvent, render, screen } from '@testing-library/react';
import { Character } from '../../types';
import { CharacterDetailsPanel } from './CharacterDetailsPanel';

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

describe('CharacterDetailsPanel', () => {
  const mockOnSave = jest.fn();
  const mockOnClose = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders character details correctly', () => {
    render(
      <CharacterDetailsPanel
        character={mockCharacter}
        onSave={mockOnSave}
        onClose={mockOnClose}
      />
    );

    expect(screen.getByTestId('character-details-panel')).toBeInTheDocument();
    expect(screen.getByTestId('name-input')).toHaveValue(mockCharacter.name);
    expect(screen.getByTestId('description-input')).toHaveValue(mockCharacter.description);
    expect(screen.getByTestId('role-input')).toHaveValue(mockCharacter.role);
  });

  it('handles input changes correctly', () => {
    render(
      <CharacterDetailsPanel
        character={mockCharacter}
        onSave={mockOnSave}
        onClose={mockOnClose}
      />
    );

    const nameInput = screen.getByTestId('name-input');
    fireEvent.change(nameInput, { target: { value: 'Jane Doe' } });
    expect(nameInput).toHaveValue('Jane Doe');

    const descriptionInput = screen.getByTestId('description-input');
    fireEvent.change(descriptionInput, { target: { value: 'Updated description' } });
    expect(descriptionInput).toHaveValue('Updated description');

    const roleInput = screen.getByTestId('role-input');
    fireEvent.change(roleInput, { target: { value: 'Antagonist' } });
    expect(roleInput).toHaveValue('Antagonist');
  });

  it('calls onSave with updated character when save button is clicked', () => {
    render(
      <CharacterDetailsPanel
        character={mockCharacter}
        onSave={mockOnSave}
        onClose={mockOnClose}
      />
    );

    const nameInput = screen.getByTestId('name-input');
    fireEvent.change(nameInput, { target: { value: 'Jane Doe' } });

    const saveButton = screen.getByTestId('save-button');
    fireEvent.click(saveButton);

    expect(mockOnSave).toHaveBeenCalledWith({
      ...mockCharacter,
      name: 'Jane Doe'
    });
  });

  it('calls onClose when close button is clicked', () => {
    render(
      <CharacterDetailsPanel
        character={mockCharacter}
        onSave={mockOnSave}
        onClose={mockOnClose}
      />
    );

    const closeButton = screen.getByTestId('close-button');
    fireEvent.click(closeButton);

    expect(mockOnClose).toHaveBeenCalled();
  });

  it('disables save button when no changes are made', () => {
    render(
      <CharacterDetailsPanel
        character={mockCharacter}
        onSave={mockOnSave}
        onClose={mockOnClose}
      />
    );

    const saveButton = screen.getByTestId('save-button');
    expect(saveButton).toBeDisabled();
  });

  it('enables save button when changes are made', () => {
    render(
      <CharacterDetailsPanel
        character={mockCharacter}
        onSave={mockOnSave}
        onClose={mockOnClose}
      />
    );

    const nameInput = screen.getByTestId('name-input');
    fireEvent.change(nameInput, { target: { value: 'Jane Doe' } });

    const saveButton = screen.getByTestId('save-button');
    expect(saveButton).not.toBeDisabled();
  });
});
