import { render, screen } from '@testing-library/react';
import React from 'react';
import { PerformanceDashboard } from '../PerformanceDashboard';

// Mock the PerformanceMonitor component
jest.mock('../PerformanceMonitor', () => ({
  PerformanceMonitor: ({
    onMetricsUpdate,
  }: {
    onMetricsUpdate: (metrics: any) => void;
  }) => {
    React.useEffect(() => {
      onMetricsUpdate({
        firstPaint: 1000,
        timeToInteractive: 2000,
        layoutShift: 0.05,
        frameRate: 60,
      });
    }, [onMetricsUpdate]);
    return null;
  },
}));

describe('PerformanceDashboard', () => {
  it('renders the dashboard title', () => {
    render(<PerformanceDashboard />);
    expect(screen.getByText('Performance Metrics')).toBeInTheDocument();
  });

  it('displays all metric cards with correct values', () => {
    render(<PerformanceDashboard />);

    // Check First Paint metric
    expect(screen.getByText('First Paint')).toBeInTheDocument();
    expect(screen.getByText('1000.00 ms')).toBeInTheDocument();

    // Check Time to Interactive metric
    expect(screen.getByText('Time to Interactive')).toBeInTheDocument();
    expect(screen.getByText('2000.00 ms')).toBeInTheDocument();

    // Check Layout Shift metric
    expect(screen.getByText('Cumulative Layout Shift')).toBeInTheDocument();
    expect(screen.getByText('0.05')).toBeInTheDocument();

    // Check Frame Rate metric
    expect(screen.getByText('Frame Rate')).toBeInTheDocument();
    expect(screen.getByText('60.00 fps')).toBeInTheDocument();
  });

  it('displays target values for all metrics', () => {
    render(<PerformanceDashboard />);

    expect(screen.getByText('Target: 1500 ms')).toBeInTheDocument();
    expect(screen.getByText('Target: 3000 ms')).toBeInTheDocument();
    expect(screen.getByText('Target: 0.1')).toBeInTheDocument();
    expect(screen.getByText('Target: 60 fps')).toBeInTheDocument();
  });

  it('shows the metrics explanation text', () => {
    render(<PerformanceDashboard />);
    expect(
      screen.getByText(/Metrics are updated in real-time/)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Target values are based on industry standards/)
    ).toBeInTheDocument();
  });

  it('updates metrics when PerformanceMonitor provides new data', () => {
    const { rerender } = render(<PerformanceDashboard />);

    // Initial render should show mocked values
    expect(screen.getByText('1000.00 ms')).toBeInTheDocument();

    // Mock a re-render with new metrics
    jest.mock('../PerformanceMonitor', () => ({
      PerformanceMonitor: ({
        onMetricsUpdate,
      }: {
        onMetricsUpdate: (metrics: any) => void;
      }) => {
        React.useEffect(() => {
          onMetricsUpdate({
            firstPaint: 1500,
            timeToInteractive: 2500,
            layoutShift: 0.08,
            frameRate: 55,
          });
        }, [onMetricsUpdate]);
        return null;
      },
    }));

    rerender(<PerformanceDashboard />);

    // Check for updated values
    expect(screen.getByText('1500.00 ms')).toBeInTheDocument();
    expect(screen.getByText('2500.00 ms')).toBeInTheDocument();
    expect(screen.getByText('0.08')).toBeInTheDocument();
    expect(screen.getByText('55.00 fps')).toBeInTheDocument();
  });
});
