import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ThemeAnalysis } from '../';
import { renderWithProviders } from '../../../../__tests__/utils/test-utils';
import { mockThemeData } from '../../../__mocks__/themeData';

// Mock the useThemeAnalysis hook
jest.mock('../../../hooks/useThemeAnalysis', () => ({
  useThemeAnalysis: () => ({
    selectedTheme: null,
    setSelectedTheme: jest.fn(),
    selectedMotif: null,
    setSelectedMotif: jest.fn(),
    selectedSymbol: null,
    setSelectedSymbol: jest.fn(),
    themeOccurrences: [],
    themeDistribution: mockThemeData.themes.map(theme => ({
      name: theme.name,
      value: theme.occurrences.reduce((sum, occ) => sum + occ.strength, 0),
    })),
    motifFrequency: mockThemeData.motifs.map(motif => ({
      name: motif.name,
      count: motif.occurrences,
    })),
    symbolContexts: mockThemeData.symbolism.map(symbol => ({
      symbol: symbol.name,
      contexts: symbol.contexts,
    })),
  }),
}));

describe('ThemeAnalysis Integration Tests', () => {
  const setup = () => {
    return renderWithProviders(<ThemeAnalysis data={mockThemeData} />);
  };

  describe('Component Rendering', () => {
    it('renders all major sections', () => {
      setup();

      // Check main sections
      expect(screen.getByText('Theme Analysis')).toBeInTheDocument();
      expect(screen.getByText('Theme Distribution')).toBeInTheDocument();
      expect(screen.getByText('Theme Occurrences')).toBeInTheDocument();
      expect(screen.getByText('Motifs')).toBeInTheDocument();
      expect(screen.getByText('Symbolism')).toBeInTheDocument();
    });

    it('displays theme list with correct data', () => {
      setup();

      mockThemeData.themes.forEach(theme => {
        expect(screen.getByText(theme.name)).toBeInTheDocument();
        expect(screen.getByText(theme.description)).toBeInTheDocument();
      });
    });

    it('shows empty state message when no theme is selected', () => {
      setup();

      expect(
        screen.getByText('Select a theme to view details')
      ).toBeInTheDocument();
    });
  });

  describe('Theme Selection', () => {
    it('updates UI when theme is selected', async () => {
      setup();
      const user = userEvent.setup();

      // Click on the first theme in the list
      const firstTheme = mockThemeData.themes[0];
      const themeButton = screen.getByText(firstTheme.name);
      await user.click(themeButton);

      // Verify theme details are displayed
      expect(
        screen.queryByText('Select a theme to view details')
      ).not.toBeInTheDocument();
      expect(screen.getByText(firstTheme.name)).toBeInTheDocument();
      expect(screen.getByText(firstTheme.description)).toBeInTheDocument();

      // Verify theme occurrences are shown
      firstTheme.occurrences.forEach(occurrence => {
        expect(screen.getByText(occurrence.context)).toBeInTheDocument();
        expect(
          screen.getByText(`Chapter ${occurrence.chapter}`)
        ).toBeInTheDocument();
      });
    });
  });

  describe('Motif Analysis', () => {
    it('displays motif list with frequencies', () => {
      setup();

      mockThemeData.motifs.forEach(motif => {
        expect(screen.getByText(motif.name)).toBeInTheDocument();
        expect(
          screen.getByText(`${motif.occurrences} occurrences`)
        ).toBeInTheDocument();
      });
    });

    it('shows motif details when selected', async () => {
      setup();
      const user = userEvent.setup();

      // Click on the first motif
      const firstMotif = mockThemeData.motifs[0];
      const motifButton = screen.getByText(firstMotif.name);
      await user.click(motifButton);

      // Verify motif details
      expect(screen.getByText(firstMotif.name)).toBeInTheDocument();
      firstMotif.contexts.forEach(context => {
        expect(screen.getByText(context)).toBeInTheDocument();
      });
    });
  });

  describe('Symbolism Analysis', () => {
    it('displays symbol list with contexts', () => {
      setup();

      mockThemeData.symbolism.forEach(symbol => {
        expect(screen.getByText(symbol.name)).toBeInTheDocument();
        expect(
          screen.getByText(`${symbol.contexts.length} appearances`)
        ).toBeInTheDocument();
      });
    });

    it('shows symbol details when selected', async () => {
      setup();
      const user = userEvent.setup();

      // Click on the first symbol
      const firstSymbol = mockThemeData.symbolism[0];
      const symbolButton = screen.getByText(firstSymbol.name);
      await user.click(symbolButton);

      // Verify symbol details
      expect(screen.getByText(firstSymbol.name)).toBeInTheDocument();
      expect(screen.getByText(firstSymbol.meaning)).toBeInTheDocument();
      firstSymbol.contexts.forEach(context => {
        expect(screen.getByText(context)).toBeInTheDocument();
      });
    });
  });

  describe('Accessibility', () => {
    it('has proper ARIA labels and roles', () => {
      setup();

      // Check main regions
      expect(
        screen.getByRole('region', { name: /theme distribution/i })
      ).toBeInTheDocument();
      expect(
        screen.getByRole('region', { name: /theme occurrences/i })
      ).toBeInTheDocument();
      expect(
        screen.getByRole('region', { name: /motifs/i })
      ).toBeInTheDocument();
      expect(
        screen.getByRole('region', { name: /symbolism/i })
      ).toBeInTheDocument();

      // Check interactive elements
      mockThemeData.themes.forEach(theme => {
        expect(
          screen.getByRole('button', { name: new RegExp(theme.name, 'i') })
        ).toBeInTheDocument();
      });
    });

    it('supports keyboard navigation', async () => {
      setup();
      const user = userEvent.setup();

      // Focus first theme
      const firstTheme = screen.getByRole('button', {
        name: new RegExp(mockThemeData.themes[0].name, 'i'),
      });
      firstTheme.focus();
      expect(firstTheme).toHaveFocus();

      // Navigate with keyboard
      await user.keyboard('{Enter}');
      expect(
        screen.queryByText('Select a theme to view details')
      ).not.toBeInTheDocument();
    });
  });

  describe('Error Handling', () => {
    it('handles missing theme data gracefully', () => {
      renderWithProviders(
        <ThemeAnalysis data={{ ...mockThemeData, themes: [] }} />
      );
      expect(screen.getByText('No themes found')).toBeInTheDocument();
    });

    it('handles missing motif data gracefully', () => {
      renderWithProviders(
        <ThemeAnalysis data={{ ...mockThemeData, motifs: [] }} />
      );
      expect(screen.getByText('No motifs found')).toBeInTheDocument();
    });

    it('handles missing symbolism data gracefully', () => {
      renderWithProviders(
        <ThemeAnalysis data={{ ...mockThemeData, symbolism: [] }} />
      );
      expect(screen.getByText('No symbols found')).toBeInTheDocument();
    });
  });

  describe('Loading States', () => {
    it('shows loading state when data is being fetched', async () => {
      // Mock loading state
      jest.mock('../../../hooks/useThemeAnalysis', () => ({
        useThemeAnalysis: () => ({
          loading: true,
          selectedTheme: null,
          setSelectedTheme: jest.fn(),
          selectedMotif: null,
          setSelectedMotif: jest.fn(),
          selectedSymbol: null,
          setSelectedSymbol: jest.fn(),
          themeOccurrences: [],
          themeDistribution: [],
          motifFrequency: [],
          symbolContexts: [],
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
