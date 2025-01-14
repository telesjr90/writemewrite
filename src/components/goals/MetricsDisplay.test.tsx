import { render, screen } from '@testing-library/react';
import { useMetrics } from '../../hooks/useMetrics';
import { MetricsDisplay } from './MetricsDisplay';

// Mock the useMetrics hook
jest.mock('../../hooks/useMetrics', () => ({
  useMetrics: jest.fn(),
}));

describe('MetricsDisplay', () => {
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
    render(<MetricsDisplay />);
    expect(screen.getByText("Today's Progress")).toBeInTheDocument();
  });

  it('displays word count progress', () => {
    render(<MetricsDisplay />);
    expect(screen.getByText('Word Count')).toBeInTheDocument();
    expect(screen.getByText('500 / 1000')).toBeInTheDocument();
  });

  it('displays writing time progress', () => {
    render(<MetricsDisplay />);
    expect(screen.getByText('Writing Time (minutes)')).toBeInTheDocument();
    expect(screen.getByText('30 / 60')).toBeInTheDocument();
  });

  it('displays weekly goals progress', () => {
    render(<MetricsDisplay />);
    expect(screen.getByText('Weekly Goals')).toBeInTheDocument();
    expect(screen.getByText('2 / 5')).toBeInTheDocument();
  });

  it('renders progress bars for each metric', () => {
    render(<MetricsDisplay />);
    const progressBars = screen.getAllByRole('progressbar');
    expect(progressBars).toHaveLength(3);

    // Check progress values
    expect(progressBars[0]).toHaveAttribute('aria-valuenow', '50'); // Word count: 500/1000
    expect(progressBars[1]).toHaveAttribute('aria-valuenow', '50'); // Writing time: 30/60
    expect(progressBars[2]).toHaveAttribute('aria-valuenow', '40'); // Weekly goals: 2/5
  });

  it('handles zero values correctly', () => {
    (useMetrics as jest.Mock).mockReturnValue({
      metrics: {
        dailyWordCount: { target: 1000, current: 0 },
        writingTime: { target: 60, current: 0 },
        weeklyGoals: { total: 5, completed: 0 },
      },
    });

    render(<MetricsDisplay />);
    const progressBars = screen.getAllByRole('progressbar');

    expect(progressBars[0]).toHaveAttribute('aria-valuenow', '0');
    expect(progressBars[1]).toHaveAttribute('aria-valuenow', '0');
    expect(progressBars[2]).toHaveAttribute('aria-valuenow', '0');
  });

  it('handles values exceeding targets correctly', () => {
    (useMetrics as jest.Mock).mockReturnValue({
      metrics: {
        dailyWordCount: { target: 1000, current: 1500 },
        writingTime: { target: 60, current: 90 },
        weeklyGoals: { total: 5, completed: 7 },
      },
    });

    render(<MetricsDisplay />);
    const progressBars = screen.getAllByRole('progressbar');

    expect(progressBars[0]).toHaveAttribute('aria-valuenow', '100');
    expect(progressBars[1]).toHaveAttribute('aria-valuenow', '100');
    expect(progressBars[2]).toHaveAttribute('aria-valuenow', '100');
  });
});
