import { render, screen } from '@testing-library/react';
import { useMetrics } from '../../hooks/useMetrics';
import { Achievements } from './Achievements';

// Mock the useMetrics hook
jest.mock('../../hooks/useMetrics', () => ({
  useMetrics: jest.fn(),
}));

describe('Achievements', () => {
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
    render(<Achievements />);
    expect(screen.getByText('Achievements')).toBeInTheDocument();
  });

  it('renders all achievement cards', () => {
    render(<Achievements />);
    expect(screen.getByText('Daily Streak')).toBeInTheDocument();
    expect(screen.getByText('Word Count Master')).toBeInTheDocument();
    expect(screen.getByText('Time Invested')).toBeInTheDocument();
    expect(screen.getByText('Goal Achiever')).toBeInTheDocument();
  });

  it('displays achievement descriptions', () => {
    render(<Achievements />);
    expect(screen.getByText('Write every day for a week')).toBeInTheDocument();
    expect(screen.getByText('Write 10,000 words in total')).toBeInTheDocument();
    expect(screen.getByText('Spend 10 hours writing')).toBeInTheDocument();
    expect(screen.getByText('Complete all weekly goals')).toBeInTheDocument();
  });

  it('shows correct progress for word count achievement', () => {
    render(<Achievements />);
    expect(screen.getByText('500 / 10000')).toBeInTheDocument();
  });

  it('shows correct progress for writing time achievement', () => {
    render(<Achievements />);
    expect(screen.getByText('30 / 600')).toBeInTheDocument();
  });

  it('shows correct progress for goals achievement', () => {
    render(<Achievements />);
    expect(screen.getByText('2 / 5')).toBeInTheDocument();
  });

  it('shows correct progress for daily streak', () => {
    render(<Achievements />);
    expect(screen.getByText('5 / 7')).toBeInTheDocument();
  });

  it('renders progress bars for each achievement', () => {
    render(<Achievements />);
    const progressBars = screen.getAllByRole('progressbar');
    expect(progressBars).toHaveLength(4);
  });

  it('renders achievement icons', () => {
    render(<Achievements />);
    // Since EmojiEventsIcon is an SVG, we can check for its presence
    const icons = document.querySelectorAll('svg');
    expect(icons.length).toBe(4);
  });

  it('displays the motivational message', () => {
    render(<Achievements />);
    expect(
      screen.getByText(
        /Keep writing to unlock more achievements! Achievements help track your progress and celebrate your writing milestones./
      )
    ).toBeInTheDocument();
  });

  it('calculates progress percentages correctly', () => {
    render(<Achievements />);
    const progressBars = screen.getAllByRole('progressbar');

    // Daily Streak: 5/7 ≈ 71.43%
    expect(progressBars[0]).toHaveAttribute('aria-valuenow', '71');

    // Word Count: 500/10000 = 5%
    expect(progressBars[1]).toHaveAttribute('aria-valuenow', '5');

    // Writing Time: 30/600 = 5%
    expect(progressBars[2]).toHaveAttribute('aria-valuenow', '5');

    // Goals: 2/5 = 40%
    expect(progressBars[3]).toHaveAttribute('aria-valuenow', '40');
  });
});
