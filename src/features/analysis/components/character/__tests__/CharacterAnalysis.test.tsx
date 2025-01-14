import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { CharacterAnalysis } from '../';
import { renderWithProviders } from '../../../../__tests__/utils/test-utils';
import { mockCharacterData } from '../../../__mocks__/characterData';

// Mock the useCharacterAnalysis hook
jest.mock('../../../hooks/useCharacterAnalysis', () => ({
  useCharacterAnalysis: () => ({
    selectedCharacter: null,
    setSelectedCharacter: jest.fn(),
    updateCharacterTrait: jest.fn(),
    relationships: mockCharacterData.relationships,
    arcs: mockCharacterData.arcs,
  }),
}));

describe('CharacterAnalysis Integration Tests', () => {
  const setup = () => {
    return renderWithProviders(<CharacterAnalysis data={mockCharacterData} />);
  };

  describe('Component Rendering', () => {
    it('renders all major sections', () => {
      setup();

      // Check main sections
      expect(screen.getByText('Character Analysis')).toBeInTheDocument();
      expect(screen.getByText('Character Arc')).toBeInTheDocument();
      expect(screen.getByText('Timeline')).toBeInTheDocument();
      expect(screen.getByText('Relationships')).toBeInTheDocument();
      expect(screen.getByText('Character Network')).toBeInTheDocument();
    });

    it('displays character list with correct data', () => {
      setup();

      mockCharacterData.characters.forEach(character => {
        expect(screen.getByText(character.name)).toBeInTheDocument();
        expect(screen.getByText(character.role)).toBeInTheDocument();
      });
    });

    it('shows empty state message when no character is selected', () => {
      setup();

      expect(
        screen.getByText('Select a character to view details')
      ).toBeInTheDocument();
    });
  });

  describe('Character Selection', () => {
    it('updates UI when character is selected', async () => {
      const { container } = setup();
      const user = userEvent.setup();

      // Click on the first character in the list
      const firstCharacter = mockCharacterData.characters[0];
      const characterButton = screen.getByText(firstCharacter.name);
      await user.click(characterButton);

      // Verify character details are displayed
      expect(
        screen.queryByText('Select a character to view details')
      ).not.toBeInTheDocument();
      expect(screen.getByText(firstCharacter.name)).toBeInTheDocument();
      expect(screen.getByText(firstCharacter.role)).toBeInTheDocument();

      // Verify character arc is updated
      const arcSection = within(
        screen.getByRole('region', { name: /character arc/i })
      );
      expect(arcSection).toBeTruthy();

      // Verify timeline is updated
      const timelineSection = within(
        screen.getByRole('region', { name: /timeline/i })
      );
      expect(timelineSection).toBeTruthy();

      // Verify relationships graph is updated
      const relationshipsSection = within(
        screen.getByRole('region', { name: /relationships/i })
      );
      expect(relationshipsSection).toBeTruthy();
    });
  });

  describe('Character Trait Editor', () => {
    it('allows adding and removing traits', async () => {
      setup();
      const user = userEvent.setup();

      // Select a character first
      const firstCharacter = mockCharacterData.characters[0];
      await user.click(screen.getByText(firstCharacter.name));

      // Add a new trait
      const traitInput = screen.getByLabelText('Add trait');
      await user.type(traitInput, 'Brave{enter}');

      // Verify trait is added
      expect(screen.getByText('Brave')).toBeInTheDocument();

      // Remove the trait
      const removeButton = screen.getByLabelText('Remove Brave');
      await user.click(removeButton);

      // Verify trait is removed
      expect(screen.queryByText('Brave')).not.toBeInTheDocument();
    });

    it('allows adding and removing goals', async () => {
      setup();
      const user = userEvent.setup();

      // Select a character first
      const firstCharacter = mockCharacterData.characters[0];
      await user.click(screen.getByText(firstCharacter.name));

      // Add a new goal
      const goalInput = screen.getByLabelText('Add goal');
      await user.type(goalInput, 'Save the world{enter}');

      // Verify goal is added
      expect(screen.getByText('Save the world')).toBeInTheDocument();

      // Remove the goal
      const removeButton = screen.getByLabelText('Remove Save the world');
      await user.click(removeButton);

      // Verify goal is removed
      expect(screen.queryByText('Save the world')).not.toBeInTheDocument();
    });
  });

  describe('Accessibility', () => {
    it('has proper ARIA labels and roles', () => {
      setup();

      // Check main regions
      expect(
        screen.getByRole('region', { name: /character arc/i })
      ).toBeInTheDocument();
      expect(
        screen.getByRole('region', { name: /timeline/i })
      ).toBeInTheDocument();
      expect(
        screen.getByRole('region', { name: /relationships/i })
      ).toBeInTheDocument();
      expect(
        screen.getByRole('region', { name: /character network/i })
      ).toBeInTheDocument();

      // Check interactive elements
      mockCharacterData.characters.forEach(character => {
        expect(
          screen.getByRole('button', { name: new RegExp(character.name, 'i') })
        ).toBeInTheDocument();
      });
    });

    it('supports keyboard navigation', async () => {
      setup();
      const user = userEvent.setup();

      // Focus first character
      const firstCharacter = screen.getByRole('button', {
        name: new RegExp(mockCharacterData.characters[0].name, 'i'),
      });
      firstCharacter.focus();
      expect(firstCharacter).toHaveFocus();

      // Navigate with keyboard
      await user.keyboard('{Enter}');
      expect(
        screen.queryByText('Select a character to view details')
      ).not.toBeInTheDocument();

      // Check if trait input is focusable
      const traitInput = screen.getByLabelText('Add trait');
      traitInput.focus();
      expect(traitInput).toHaveFocus();
    });
  });

  describe('Error Handling', () => {
    it('handles missing character data gracefully', () => {
      renderWithProviders(
        <CharacterAnalysis data={{ ...mockCharacterData, characters: [] }} />
      );
      expect(screen.getByText('No characters found')).toBeInTheDocument();
    });

    it('handles missing relationship data gracefully', () => {
      renderWithProviders(
        <CharacterAnalysis data={{ ...mockCharacterData, relationships: [] }} />
      );
      // Component should still render without relationships
      expect(screen.getByText('Character Analysis')).toBeInTheDocument();
    });
  });

  describe('Loading States', () => {
    it('shows loading state when data is being fetched', async () => {
      // Mock loading state
      jest.mock('../../../hooks/useCharacterAnalysis', () => ({
        useCharacterAnalysis: () => ({
          loading: true,
          selectedCharacter: null,
          setSelectedCharacter: jest.fn(),
          updateCharacterTrait: jest.fn(),
          relationships: [],
          arcs: [],
        }),
      }));

      setup();
      expect(screen.getByText('Loading...')).toBeInTheDocument();

      // Wait for loading to complete
      await waitFor(() => {
        expect(screen.queryByText('Loading...')).not.toBeInTheDocument();
      });
    });
  });
});
