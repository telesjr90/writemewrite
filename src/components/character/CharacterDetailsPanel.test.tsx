import { render, screen, fireEvent } from '@testing-library/react';
import { CharacterDetailsPanel } from './CharacterDetailsPanel';
import { CharacterNode, CharacterArc } from '../../types/character';

describe('CharacterDetailsPanel', () => {
  const mockCharacter: CharacterNode = {
    id: '1',
    name: 'John Doe',
    type: 'major',
    description: 'Main protagonist',
    relationships: []
  };

  const mockArc: CharacterArc = {
    id: '1',
    characterId: '1',
    name: 'John Doe',
    arcPoints: [],
    traits: [
      { name: 'Courage', initialValue: 2, finalValue: 4 },
      { name: 'Wisdom', initialValue: 1, finalValue: 3 }
    ]
  };

  const mockOnUpdate = jest.fn();

  it('renders character details correctly', () => {
    render(
      <CharacterDetailsPanel
        character={mockCharacter}
        arc={mockArc}
        onUpdate={mockOnUpdate}
      />
    );

    expect(screen.getByText('John Doe')).toBeInTheDocument();
    expect(screen.getByText('Main protagonist')).toBeInTheDocument();
    expect(screen.getByText('Courage')).toBeInTheDocument();
  });

  it('enables editing mode when edit button is clicked', () => {
    render(
      <CharacterDetailsPanel
        character={mockCharacter}
        arc={mockArc}
        onUpdate={mockOnUpdate}
      />
    );

    fireEvent.click(screen.getByRole('button'));
    expect(screen.getByRole('textbox', { name: /description/i })).toBeInTheDocument();
  });

  it('calls onUpdate with modified data when saving', () => {
    render(
      <CharacterDetailsPanel
        character={mockCharacter}
        arc={mockArc}
        onUpdate={mockOnUpdate}
      />
    );

    // Enter edit mode
    fireEvent.click(screen.getByRole('button'));

    // Modify description
    fireEvent.change(screen.getByRole('textbox', { name: /description/i }), {
      target: { value: 'Updated description' }
    });

    // Save changes
    fireEvent.click(screen.getByText('Save Changes'));

    expect(mockOnUpdate).toHaveBeenCalledWith(
      expect.objectContaining({ description: 'Updated description' }),
      expect.any(Object)
    );
  });
}); 