import { fireEvent, render, screen } from '@testing-library/react';
import { CharacterSheet } from './CharacterSheet';

const mockCharacter = {
  id: '1',
  name: 'John Smith',
  description: 'A brave hero',
  type: 'Protagonist',
  traits: [
    {
      name: 'Bravery',
      value: 0.8,
      development: {
        startValue: 0.6,
        endValue: 0.8,
        milestones: []
      }
    },
    {
      name: 'Intelligence',
      value: 0.7,
      development: {
        startValue: 0.7,
        endValue: 0.7,
        milestones: []
      }
    }
  ],
  arc: {
    stages: [
      {
        name: 'Beginning',
        description: 'Starting the journey',
        goals: ['Find the artifact'],
        conflicts: ['Unknown dangers']
      },
      {
        name: 'Middle',
        description: 'Facing challenges',
        goals: ['Overcome obstacles'],
        conflicts: ['Enemy forces']
      }
    ],
    currentStage: 0,
    progression: 0
  }
};

describe('CharacterSheet', () => {
  const onSave = jest.fn();
  const onClose = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders with initial character data', () => {
    render(
      <CharacterSheet
        character={mockCharacter}
        onSave={onSave}
        onClose={onClose}
      />
    );

    expect(screen.getByText('Character Sheet')).toBeInTheDocument();
    expect(screen.getByLabelText('Name')).toHaveValue('John Smith');
    expect(screen.getByLabelText('Description')).toHaveValue('A brave hero');
    expect(screen.getByLabelText('Type')).toHaveValue('Protagonist');
  });

  it('switches between tabs', () => {
    render(
      <CharacterSheet
        character={mockCharacter}
        onSave={onSave}
        onClose={onClose}
      />
    );

    // Click Traits tab
    fireEvent.click(screen.getByText('Traits'));
    expect(screen.getByText('Bravery')).toBeInTheDocument();
    expect(screen.getByText('Intelligence')).toBeInTheDocument();

    // Click Character Arc tab
    fireEvent.click(screen.getByText('Character Arc'));
    expect(screen.getByText('Beginning')).toBeInTheDocument();
    expect(screen.getByText('Middle')).toBeInTheDocument();

    // Click back to Basic Info tab
    fireEvent.click(screen.getByText('Basic Info'));
    expect(screen.getByLabelText('Name')).toBeInTheDocument();
  });

  it('updates character data and enables save button', () => {
    render(
      <CharacterSheet
        character={mockCharacter}
        onSave={onSave}
        onClose={onClose}
      />
    );

    const nameInput = screen.getByLabelText('Name');
    fireEvent.change(nameInput, { target: { value: 'Jane Smith' } });

    const saveButton = screen.getByText('Save');
    expect(saveButton).toBeEnabled();

    fireEvent.click(saveButton);
    expect(onSave).toHaveBeenCalledWith(expect.objectContaining({
      ...mockCharacter,
      name: 'Jane Smith'
    }));
  });

  it('calls onClose when close button is clicked', () => {
    render(
      <CharacterSheet
        character={mockCharacter}
        onSave={onSave}
        onClose={onClose}
      />
    );

    fireEvent.click(screen.getByText('Close'));
    expect(onClose).toHaveBeenCalled();
  });

  it('displays character traits with trends', () => {
    render(
      <CharacterSheet
        character={mockCharacter}
        onSave={onSave}
        onClose={onClose}
      />
    );

    fireEvent.click(screen.getByText('Traits'));

    // Bravery trait should show positive trend
    const braveryCard = screen.getByText('Bravery').closest('div');
    expect(braveryCard).toHaveTextContent('0.8');
    expect(braveryCard).toHaveTextContent('0.2'); // trend value

    // Intelligence trait should show no trend
    const intelligenceCard = screen.getByText('Intelligence').closest('div');
    expect(intelligenceCard).toHaveTextContent('0.7');
    expect(intelligenceCard).toHaveTextContent('0'); // trend value
  });

  it('displays character arc stages with goals and conflicts', () => {
    render(
      <CharacterSheet
        character={mockCharacter}
        onSave={onSave}
        onClose={onClose}
      />
    );

    fireEvent.click(screen.getByText('Character Arc'));

    // Check first stage
    expect(screen.getByText('Beginning')).toBeInTheDocument();
    expect(screen.getByText('Starting the journey')).toBeInTheDocument();
    expect(screen.getByText('Find the artifact')).toBeInTheDocument();
    expect(screen.getByText('Unknown dangers')).toBeInTheDocument();

    // Check second stage
    expect(screen.getByText('Middle')).toBeInTheDocument();
    expect(screen.getByText('Facing challenges')).toBeInTheDocument();
    expect(screen.getByText('Overcome obstacles')).toBeInTheDocument();
    expect(screen.getByText('Enemy forces')).toBeInTheDocument();
  });

  it('disables save button when no changes are made', () => {
    render(
      <CharacterSheet
        character={mockCharacter}
        onSave={onSave}
        onClose={onClose}
      />
    );

    expect(screen.getByText('Save')).toBeDisabled();
  });
});
