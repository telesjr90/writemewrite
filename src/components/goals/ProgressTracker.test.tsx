import { ThemeProvider } from '@mui/material/styles';
import { render, screen } from '@testing-library/react';
import { theme } from '../../theme';
import { GoalMetrics } from '../../types/progress';
import { ProgressTracker } from './ProgressTracker';

// Mock Chart.js to prevent canvas errors in tests
jest.mock('react-chartjs-2', () => ({
  Line: () => null,
}));

describe('ProgressTracker', () => {
  const mockMetrics: GoalMetrics = {
    dailyWordCount: {
      current: 500,
      target: 1000,
    },
    chapterProgress: {
      current: 3,
      total: 10,
    },
    writingTime: {
      minutes: 45,
      target: 120,
    },
    weeklyGoals: {
      completed: 2,
      total: 5,
    },
  };

  const renderComponent = (props = {}) => {
    return render(
      <ThemeProvider theme={theme}>
        <ProgressTracker metrics={mockMetrics} {...props} />
      </ThemeProvider>
    );
  };

  it('renders all metric sections', () => {
    renderComponent();

    expect(screen.getByText('Daily Word Count')).toBeInTheDocument();
    expect(screen.getByText('Chapter Progress')).toBeInTheDocument();
    expect(screen.getByText('Writing Time')).toBeInTheDocument();
    expect(screen.getByText('Weekly Goals')).toBeInTheDocument();
  });

  it('displays correct metric values', () => {
    renderComponent();

    expect(screen.getByText('500 / 1000')).toBeInTheDocument();
    expect(screen.getByText('3 / 10')).toBeInTheDocument();
    expect(screen.getByText('45 / 120 minutes')).toBeInTheDocument();
    expect(screen.getByText('2 / 5')).toBeInTheDocument();
  });

  it('calculates progress correctly', () => {
    renderComponent();

    const progressBars = screen.getAllByRole('progressbar');
    expect(progressBars).toHaveLength(4);

    // Daily Word Count (500/1000 = 50%)
    expect(progressBars[0]).toHaveAttribute('aria-valuenow', '50');

    // Chapter Progress (3/10 = 30%)
    expect(progressBars[1]).toHaveAttribute('aria-valuenow', '30');

    // Writing Time (45/120 = 37.5%)
    expect(progressBars[2]).toHaveAttribute('aria-valuenow', '37.5');

    // Weekly Goals (2/5 = 40%)
    expect(progressBars[3]).toHaveAttribute('aria-valuenow', '40');
  });

  it('handles zero values correctly', () => {
    const zeroMetrics: GoalMetrics = {
      dailyWordCount: {
        current: 0,
        target: 1000,
      },
      chapterProgress: {
        current: 0,
        total: 10,
      },
      writingTime: {
        minutes: 0,
        target: 120,
      },
      weeklyGoals: {
        completed: 0,
        total: 5,
      },
    };

    renderComponent({ metrics: zeroMetrics });

    const progressBars = screen.getAllByRole('progressbar');
    progressBars.forEach(bar => {
      expect(bar).toHaveAttribute('aria-valuenow', '0');
    });
  });

  it('handles values exceeding targets', () => {
    const exceededMetrics: GoalMetrics = {
      dailyWordCount: {
        current: 1500,
        target: 1000,
      },
      chapterProgress: {
        current: 12,
        total: 10,
      },
      writingTime: {
        minutes: 150,
        target: 120,
      },
      weeklyGoals: {
        completed: 6,
        total: 5,
      },
    };

    renderComponent({ metrics: exceededMetrics });

    const progressBars = screen.getAllByRole('progressbar');
    progressBars.forEach(bar => {
      expect(bar).toHaveAttribute('aria-valuenow', '100');
    });
  });
});
