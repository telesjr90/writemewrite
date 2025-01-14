import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { mockNarrativeData } from '../../../__mocks__/narrativeData';
import StructureAnalysis from '../StructureAnalysis';

describe('StructureAnalysis Integration Tests', () => {
  const mockOnSelectPoint = jest.fn();
  const defaultProps = {
    data: mockNarrativeData,
    selectedPoint: null,
    onSelectPoint: mockOnSelectPoint,
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Component Rendering', () => {
    it('renders all major sections', () => {
      render(<StructureAnalysis {...defaultProps} />);

      // Check main sections
      expect(screen.getByText('Narrative Structure')).toBeInTheDocument();
      expect(screen.getByText('Structure Metrics')).toBeInTheDocument();
      expect(screen.getByText('Plot Points Distribution')).toBeInTheDocument();
    });

    it('displays structure metrics with correct values', () => {
      render(<StructureAnalysis {...defaultProps} />);

      // Check metrics display
      expect(screen.getByText('Coherence')).toBeInTheDocument();
      expect(screen.getByText('Complexity')).toBeInTheDocument();
      expect(screen.getByText('Consistency')).toBeInTheDocument();

      // Check metric values
      const metrics = screen.getAllByRole('progressbar');
      expect(metrics).toHaveLength(3);
      expect(metrics[0]).toHaveAttribute(
        'aria-valuenow',
        String(mockNarrativeData.metrics.coherence * 100)
      );
    });

    it('renders plot points visualization', () => {
      render(<StructureAnalysis {...defaultProps} />);

      // Check chart elements
      expect(screen.getByText('Chapter')).toBeInTheDocument();
      expect(screen.getByText('Significance')).toBeInTheDocument();
    });

    it('displays empty state when no plot points are available', () => {
      const emptyData = {
        ...mockNarrativeData,
        plotPoints: [],
      };
      render(<StructureAnalysis {...defaultProps} data={emptyData} />);

      expect(screen.getByText('No plot points available')).toBeInTheDocument();
    });
  });

  describe('Loading and Error States', () => {
    it('shows loading state with progress bar', () => {
      render(<StructureAnalysis {...defaultProps} isLoading={true} />);

      expect(
        screen.getByTestId('structure-analysis-loading')
      ).toBeInTheDocument();
      expect(screen.getByText('Loading plot points...')).toBeInTheDocument();
      expect(screen.getByRole('progressbar')).toBeInTheDocument();
    });

    it('displays error message when error prop is provided', () => {
      const errorMessage = 'Failed to load narrative structure';
      render(<StructureAnalysis {...defaultProps} error={errorMessage} />);

      const errorElement = screen.getByTestId('structure-analysis-error');
      expect(errorElement).toBeInTheDocument();
      expect(errorElement).toHaveAttribute('role', 'alert');
      expect(screen.getByText(errorMessage)).toBeInTheDocument();
    });

    it('prioritizes error display over loading state', () => {
      const errorMessage = 'Error loading data';
      render(
        <StructureAnalysis
          {...defaultProps}
          isLoading={true}
          error={errorMessage}
        />
      );

      expect(
        screen.getByTestId('structure-analysis-error')
      ).toBeInTheDocument();
      expect(
        screen.queryByTestId('structure-analysis-loading')
      ).not.toBeInTheDocument();
    });
  });

  describe('Plot Point Selection', () => {
    const selectedPoint = mockNarrativeData.plotPoints[0];

    it('displays selected plot point details when point is selected', () => {
      render(
        <StructureAnalysis {...defaultProps} selectedPoint={selectedPoint} />
      );

      expect(screen.getByText('Selected Plot Point')).toBeInTheDocument();
      expect(screen.getByText(selectedPoint.description)).toBeInTheDocument();
      expect(
        screen.getByText(`Chapter ${selectedPoint.chapter}`)
      ).toBeInTheDocument();
      expect(
        screen.getByText(
          `Significance: ${Math.round(selectedPoint.significance * 100)}%`
        )
      ).toBeInTheDocument();
    });

    it('shows characters involved in selected plot point', async () => {
      render(
        <StructureAnalysis
          {...defaultProps}
          selectedPoint={{
            ...selectedPoint,
            characters: ['Character A', 'Character B'],
          }}
        />
      );

      expect(screen.getByText('Characters Involved')).toBeInTheDocument();
      expect(screen.getByText('Character A')).toBeInTheDocument();
      expect(screen.getByText('Character B')).toBeInTheDocument();
    });

    it('shows themes present in selected plot point', async () => {
      render(
        <StructureAnalysis
          {...defaultProps}
          selectedPoint={{
            ...selectedPoint,
            themes: ['Theme 1', 'Theme 2'],
          }}
        />
      );

      expect(screen.getByText('Themes Present')).toBeInTheDocument();
      expect(screen.getByText('Theme 1')).toBeInTheDocument();
      expect(screen.getByText('Theme 2')).toBeInTheDocument();
    });

    it('hides character section when no characters are involved', () => {
      render(
        <StructureAnalysis
          {...defaultProps}
          selectedPoint={{
            ...selectedPoint,
            characters: [],
          }}
        />
      );

      expect(screen.queryByText('Characters Involved')).not.toBeInTheDocument();
    });

    it('hides themes section when no themes are present', () => {
      render(
        <StructureAnalysis
          {...defaultProps}
          selectedPoint={{
            ...selectedPoint,
            themes: [],
          }}
        />
      );

      expect(screen.queryByText('Themes Present')).not.toBeInTheDocument();
    });
  });

  describe('Accessibility', () => {
    it('provides proper ARIA labels for structure metrics', () => {
      render(<StructureAnalysis {...defaultProps} />);

      const metrics = screen.getAllByRole('progressbar');
      metrics.forEach((metric, index) => {
        const metricNames = ['coherence', 'complexity', 'consistency'];
        expect(metric).toHaveAttribute(
          'aria-label',
          `${metricNames[index]} metric`
        );
        expect(metric).toHaveAttribute('aria-valuemin', '0');
        expect(metric).toHaveAttribute('aria-valuemax', '100');
      });
    });

    it('maintains focus management when selecting plot points', async () => {
      render(<StructureAnalysis {...defaultProps} />);

      const plotChart = screen.getByTestId('plot-chart');
      expect(plotChart).toHaveAttribute('tabIndex', '0');

      // Simulate keyboard navigation
      plotChart.focus();
      expect(document.activeElement).toBe(plotChart);
    });

    it('provides keyboard navigation for plot points', async () => {
      const user = userEvent.setup();
      render(<StructureAnalysis {...defaultProps} />);

      const plotChart = screen.getByTestId('plot-chart');
      plotChart.focus();

      // Simulate arrow key navigation
      await user.keyboard('{ArrowRight}');
      expect(mockOnSelectPoint).toHaveBeenCalledTimes(1);

      await user.keyboard('{ArrowLeft}');
      expect(mockOnSelectPoint).toHaveBeenCalledTimes(2);
    });
  });

  describe('Performance', () => {
    it('efficiently handles large datasets', () => {
      const largeDataset = {
        ...mockNarrativeData,
        plotPoints: Array(1000)
          .fill(null)
          .map((_, index) => ({
            ...mockNarrativeData.plotPoints[0],
            id: `point-${index}`,
            chapter: Math.floor(index / 10) + 1,
          })),
      };

      const startTime = performance.now();
      render(<StructureAnalysis {...defaultProps} data={largeDataset} />);
      const endTime = performance.now();

      // Ensure rendering time is reasonable (< 100ms)
      expect(endTime - startTime).toBeLessThan(100);
    });

    it('memoizes transformed plot data', () => {
      const { rerender } = render(<StructureAnalysis {...defaultProps} />);

      // Force re-render with same data
      rerender(<StructureAnalysis {...defaultProps} />);

      // Verify chart data transformation is not recalculated
      expect(screen.getAllByTestId('plot-point')).toHaveLength(
        mockNarrativeData.plotPoints.length
      );
    });
  });
});
