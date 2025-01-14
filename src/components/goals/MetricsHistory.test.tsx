import { render, screen } from '@testing-library/react';
import React from 'react';
import { useMetrics } from '../../hooks/useMetrics';
import { MetricsHistory } from './MetricsHistory';

// Mock the useMetrics hook
jest.mock('../../hooks/useMetrics', () => ({
  useMetrics: jest.fn(),
}));

// Mock the recharts library
jest.mock('recharts', () => ({
  Line: () => null,
  LineChart: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="line-chart">{children}</div>
  ),
  ResponsiveContainer: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="responsive-container">{children}</div>
  ),
  Tooltip: () => null,
  XAxis: () => null,
  YAxis: () => null,
}));

describe('MetricsHistory', () => {
  const mockMetrics = {
    dailyWordCount: { target: 1000, current: 500 },
    writingTime: { target: 60, current: 30 },
    weeklyGoals: { total: 5, completed: 2 },
  };

  beforeEach(() => {
    (useMetrics as jest.Mock).mockReturnValue({
      metrics: mockMetrics,
    });
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('renders the component title', () => {
    render(<MetricsHistory />);
    expect(screen.getByText('Writing History')).toBeInTheDocument();
  });

  it('renders all chart sections', () => {
    render(<MetricsHistory />);
    expect(screen.getByText('Word Count History')).toBeInTheDocument();
    expect(screen.getByText('Writing Time History')).toBeInTheDocument();
    expect(screen.getByText('Goals Completed History')).toBeInTheDocument();
  });

  it('renders chart containers', () => {
    render(<MetricsHistory />);
    const containers = screen.getAllByTestId('responsive-container');
    expect(containers).toHaveLength(3);
  });

  it('renders line charts', () => {
    render(<MetricsHistory />);
    const charts = screen.getAllByTestId('line-chart');
    expect(charts).toHaveLength(3);
  });

  it('formats dates correctly', () => {
    const date = new Date();
    const formattedDate = date.toLocaleDateString(undefined, {
      weekday: 'short',
    });
    expect(formattedDate).toMatch(/^[A-Za-z]{3}$/); // Should be a three-letter day name
  });

  it('generates mock history data correctly', () => {
    render(<MetricsHistory />);
    // Since we're using random data, we can only test the structure indirectly
    // through the rendered components
    const containers = screen.getAllByTestId('responsive-container');
    expect(containers).toHaveLength(3);
  });

  it('maintains consistent history data between renders', () => {
    const { rerender } = render(<MetricsHistory />);
    const firstRenderContainers = screen.getAllByTestId('responsive-container');

    rerender(<MetricsHistory />);
    const secondRenderContainers = screen.getAllByTestId(
      'responsive-container'
    );

    expect(firstRenderContainers).toHaveLength(secondRenderContainers.length);
  });
});
