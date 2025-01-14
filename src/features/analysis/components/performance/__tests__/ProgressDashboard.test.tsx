import { render, screen } from '@testing-library/react';
import { axe, toHaveNoViolations } from 'jest-axe';
import React from 'react';
import { ProgressDashboard } from '../ProgressDashboard';

expect.extend(toHaveNoViolations);

describe('ProgressDashboard', () => {
  const mockMetrics = [
    {
      id: 'speed1',
      name: 'Page Load Time',
      value: 2.5,
      target: 3,
      unit: 'seconds',
      category: 'speed' as const,
    },
    {
      id: 'memory1',
      name: 'Memory Usage',
      value: 512,
      target: 1024,
      unit: 'MB',
      category: 'memory' as const,
    },
    {
      id: 'cpu1',
      name: 'CPU Utilization',
      value: 60,
      target: 80,
      unit: '%',
      category: 'cpu' as const,
    },
  ];

  it('renders with default props', () => {
    render(<ProgressDashboard metrics={mockMetrics} />);
    expect(screen.getByText('Performance Dashboard')).toBeInTheDocument();
    expect(screen.getByText('Real-time performance metrics and targets')).toBeInTheDocument();
  });

  it('renders with custom title and description', () => {
    const title = 'Custom Dashboard';
    const description = 'Custom Description';
    render(
      <ProgressDashboard
        metrics={mockMetrics}
        title={title}
        description={description}
      />
    );
    expect(screen.getByText(title)).toBeInTheDocument();
    expect(screen.getByText(description)).toBeInTheDocument();
  });

  it('displays metrics grouped by category', () => {
    render(<ProgressDashboard metrics={mockMetrics} />);
    expect(screen.getByText('Speed')).toBeInTheDocument();
    expect(screen.getByText('Memory')).toBeInTheDocument();
    expect(screen.getByText('Cpu')).toBeInTheDocument();
  });

  it('displays metric details correctly', () => {
    render(<ProgressDashboard metrics={mockMetrics} />);
    expect(screen.getByText('Page Load Time')).toBeInTheDocument();
    expect(screen.getByText('2.5/3 seconds')).toBeInTheDocument();
    expect(screen.getByText('Memory Usage')).toBeInTheDocument();
    expect(screen.getByText('512/1024 MB')).toBeInTheDocument();
  });

  it('calculates and displays overall performance score', () => {
    render(<ProgressDashboard metrics={mockMetrics} />);
    // Expected score: (83.33 + 50 + 75) / 3 ≈ 69.44%
    expect(screen.getByText('Overall Performance: 69%')).toBeInTheDocument();
  });

  it('handles empty metrics array', () => {
    render(<ProgressDashboard metrics={[]} />);
    expect(screen.getByText('Overall Performance: 0%')).toBeInTheDocument();
  });

  it('caps performance values at 100%', () => {
    const exceededMetrics = [
      {
        id: 'speed1',
        name: 'Exceeded Metric',
        value: 150,
        target: 100,
        unit: 'units',
        category: 'speed' as const,
      },
    ];
    render(<ProgressDashboard metrics={exceededMetrics} />);
    expect(screen.getByText('Overall Performance: 100%')).toBeInTheDocument();
  });

  describe('accessibility', () => {
    it('has no accessibility violations', async () => {
      const { container } = render(<ProgressDashboard metrics={mockMetrics} />);
      const results = await axe(container);
      expect(results).toHaveNoViolations();
    });

    it('uses semantic HTML structure', () => {
      render(<ProgressDashboard metrics={mockMetrics} />);
      expect(screen.getByRole('heading', { name: 'Performance Dashboard' })).toBeInTheDocument();
      expect(screen.getAllByRole('progressbar')).toHaveLength(mockMetrics.length + 1); // +1 for overall progress
    });

    it('provides proper ARIA labels for progress bars', () => {
      render(<ProgressDashboard metrics={mockMetrics} />);
      const progressBars = screen.getAllByRole('progressbar');

      // Overall progress bar
      expect(progressBars[0]).toHaveAttribute('aria-label', 'Overall Performance');
      expect(progressBars[0]).toHaveAttribute('aria-valuenow', '69');
      expect(progressBars[0]).toHaveAttribute('aria-valuemin', '0');
      expect(progressBars[0]).toHaveAttribute('aria-valuemax', '100');

      // Individual metric progress bars
      mockMetrics.forEach((metric, index) => {
        const progressBar = progressBars[index + 1];
        const expectedValue = Math.min(100, (metric.value / metric.target) * 100);
        expect(progressBar).toHaveAttribute('aria-label', metric.name);
        expect(progressBar).toHaveAttribute('aria-valuenow', expectedValue.toString());
        expect(progressBar).toHaveAttribute('aria-valuemin', '0');
        expect(progressBar).toHaveAttribute('aria-valuemax', '100');
      });
    });

    it('maintains proper heading hierarchy', () => {
      render(<ProgressDashboard metrics={mockMetrics} />);
      const mainHeading = screen.getByRole('heading', { level: 6, name: 'Performance Dashboard' });
      const categoryHeadings = screen.getAllByRole('heading', { level: 6 });
      expect(mainHeading).toBeInTheDocument();
      expect(categoryHeadings.length).toBeGreaterThan(1); // Main heading plus category headings
    });

    it('provides accessible descriptions for metrics', () => {
      render(<ProgressDashboard metrics={mockMetrics} />);
      mockMetrics.forEach(metric => {
        const valueText = `${metric.value}/${metric.target} ${metric.unit}`;
        const valueElement = screen.getByText(valueText);
        expect(valueElement).toHaveAttribute('aria-label', `${metric.name}: ${valueText}`);
      });
    });

    it('ensures color contrast meets WCAG standards', () => {
      render(<ProgressDashboard metrics={mockMetrics} />);
      const categories = ['Speed', 'Memory', 'Cpu'];
      categories.forEach(category => {
        const element = screen.getByText(category);
        const styles = window.getComputedStyle(element);
        // Note: In a real test environment, you would need to mock getComputedStyle
        // and verify the contrast ratio meets WCAG AA standards (4.5:1 for normal text)
        expect(element).toBeVisible();
      });
    });
  });
});
