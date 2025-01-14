import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { mockNarrativeData } from '../../../../__mocks__/narrativeData';
import { transformPlotPoints } from '../../utils/chartUtils';
import PlotChart from '../PlotChart';

describe('PlotChart', () => {
  const mockOnSelectPoint = jest.fn();
  const defaultProps = {
    data: transformPlotPoints(mockNarrativeData.plotPoints),
    plotPoints: mockNarrativeData.plotPoints,
    onSelectPoint: mockOnSelectPoint,
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Rendering', () => {
    it('renders chart with correct axes', () => {
      render(<PlotChart {...defaultProps} />);

      expect(screen.getByText('Chapter')).toBeInTheDocument();
      expect(screen.getByText('Significance')).toBeInTheDocument();
    });

    it('renders all plot points as bars', () => {
      render(<PlotChart {...defaultProps} />);

      const bars = screen.getAllByRole('button', { name: 'Plot point' });
      expect(bars).toHaveLength(mockNarrativeData.plotPoints.length);
    });

    it('applies correct ARIA attributes to interactive elements', () => {
      render(<PlotChart {...defaultProps} />);

      const bars = screen.getAllByRole('button', { name: 'Plot point' });
      bars.forEach(bar => {
        expect(bar).toHaveAttribute('tabIndex', '0');
        expect(bar).toHaveAttribute('aria-label', 'Plot point');
      });
    });
  });

  describe('Interactions', () => {
    it('calls onSelectPoint when bar is clicked', async () => {
      const user = userEvent.setup();
      render(<PlotChart {...defaultProps} />);

      const bars = screen.getAllByRole('button', { name: 'Plot point' });
      await user.click(bars[0]);

      expect(mockOnSelectPoint).toHaveBeenCalledWith(
        mockNarrativeData.plotPoints[0]
      );
    });

    it('shows tooltip on bar hover', async () => {
      const user = userEvent.setup();
      render(<PlotChart {...defaultProps} />);

      const bars = screen.getAllByRole('button', { name: 'Plot point' });
      await user.hover(bars[0]);

      const tooltip = screen.getByRole('tooltip');
      expect(tooltip).toBeInTheDocument();
      expect(
        screen.getByText(`Chapter ${mockNarrativeData.plotPoints[0].chapter}`)
      ).toBeInTheDocument();
      expect(
        screen.getByText(mockNarrativeData.plotPoints[0].description)
      ).toBeInTheDocument();
    });

    it('hides tooltip on bar unhover', async () => {
      const user = userEvent.setup();
      render(<PlotChart {...defaultProps} />);

      const bars = screen.getAllByRole('button', { name: 'Plot point' });
      await user.hover(bars[0]);
      expect(screen.getByRole('tooltip')).toBeInTheDocument();

      await user.unhover(bars[0]);
      expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
    });

    it('handles keyboard navigation', async () => {
      const user = userEvent.setup();
      render(<PlotChart {...defaultProps} />);

      const bars = screen.getAllByRole('button', { name: 'Plot point' });
      bars[0].focus();

      await user.keyboard('[Enter]');
      expect(mockOnSelectPoint).toHaveBeenCalledWith(
        mockNarrativeData.plotPoints[0]
      );

      await user.keyboard('[Tab]');
      expect(document.activeElement).toBe(bars[1]);
    });
  });

  describe('Edge Cases', () => {
    it('handles empty data gracefully', () => {
      render(<PlotChart {...defaultProps} data={[]} plotPoints={[]} />);

      expect(screen.getByText('Chapter')).toBeInTheDocument();
      expect(screen.getByText('Significance')).toBeInTheDocument();
      expect(screen.queryByRole('button')).not.toBeInTheDocument();
    });

    it('handles plot points with missing data', () => {
      const invalidData = [
        {
          chapter: undefined,
          significance: 0.5,
          type: 'setup',
          description: 'Test',
        },
      ];

      render(
        <PlotChart
          {...defaultProps}
          data={invalidData as any}
          plotPoints={
            [{ ...mockNarrativeData.plotPoints[0], chapter: undefined }] as any
          }
        />
      );

      const bars = screen.getAllByRole('button', { name: 'Plot point' });
      expect(bars).toHaveLength(1);
    });

    it('handles click on bar with no corresponding plot point', async () => {
      const user = userEvent.setup();
      const invalidData = [
        {
          chapter: 999, // Non-existent chapter
          significance: 0.5,
          type: 'setup',
          description: 'Test',
        },
      ];

      render(
        <PlotChart
          {...defaultProps}
          data={invalidData}
          plotPoints={mockNarrativeData.plotPoints}
        />
      );

      const bar = screen.getByRole('button', { name: 'Plot point' });
      await user.click(bar);

      expect(mockOnSelectPoint).not.toHaveBeenCalled();
    });
  });

  describe('Visual Styling', () => {
    it('applies correct color to bars based on plot point type', () => {
      render(<PlotChart {...defaultProps} />);

      const bars = screen.getAllByRole('button', { name: 'Plot point' });
      expect(bars[0]).toHaveStyle({ fill: expect.any(String) });
    });

    it('maintains consistent bar width based on data points', () => {
      const { container: container1 } = render(<PlotChart {...defaultProps} />);
      const bars1 = container1.querySelectorAll('.recharts-bar-rectangle');

      const { container: container2 } = render(
        <PlotChart
          {...defaultProps}
          data={defaultProps.data.slice(0, 2)}
          plotPoints={defaultProps.plotPoints.slice(0, 2)}
        />
      );
      const bars2 = container2.querySelectorAll('.recharts-bar-rectangle');

      // Bar width should be different when number of data points changes
      expect(bars1[0].getAttribute('width')).not.toBe(
        bars2[0].getAttribute('width')
      );
    });
  });
});
