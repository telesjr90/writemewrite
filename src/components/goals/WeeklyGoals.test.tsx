import { fireEvent, render, screen } from '@testing-library/react';
import { useMetrics } from '../../hooks/useMetrics';
import { WeeklyGoals } from './WeeklyGoals';

// Mock the useMetrics hook
jest.mock('../../hooks/useMetrics', () => ({
  useMetrics: jest.fn(),
}));

describe('WeeklyGoals', () => {
  const mockMetrics = {
    dailyWordCount: { target: 1000, current: 500 },
    writingTime: { target: 60, current: 30 },
    weeklyGoals: { total: 5, completed: 2 },
  };

  const mockCompleteWeeklyGoal = jest.fn();

  beforeEach(() => {
    (useMetrics as jest.Mock).mockReturnValue({
      metrics: mockMetrics,
      completeWeeklyGoal: mockCompleteWeeklyGoal,
    });
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('renders the component title and progress', () => {
    render(<WeeklyGoals />);
    expect(screen.getByText('Weekly Goals')).toBeInTheDocument();
    expect(screen.getByText('2 of 5 goals completed')).toBeInTheDocument();
  });

  it('renders initial goals list', () => {
    render(<WeeklyGoals />);
    expect(
      screen.getByText('Write for at least 30 minutes each day')
    ).toBeInTheDocument();
    expect(screen.getByText('Complete one chapter')).toBeInTheDocument();
    expect(
      screen.getByText('Review and edit previous work')
    ).toBeInTheDocument();
    expect(screen.getByText('Outline next chapter')).toBeInTheDocument();
    expect(
      screen.getByText('Research character background')
    ).toBeInTheDocument();
  });

  it('allows adding new goals', () => {
    render(<WeeklyGoals />);
    const input = screen.getByPlaceholderText('Add a new goal');
    const addButton = screen.getByText('Add');

    fireEvent.change(input, { target: { value: 'New test goal' } });
    fireEvent.click(addButton);

    expect(screen.getByText('New test goal')).toBeInTheDocument();
  });

  it('prevents adding empty goals', () => {
    render(<WeeklyGoals />);
    const input = screen.getByPlaceholderText('Add a new goal');
    const addButton = screen.getByText('Add');

    fireEvent.change(input, { target: { value: '   ' } });
    expect(addButton).toBeDisabled();
  });

  it('allows completing goals', () => {
    render(<WeeklyGoals />);
    const firstGoalCheckbox = screen.getAllByRole('checkbox')[0];

    fireEvent.click(firstGoalCheckbox);
    expect(firstGoalCheckbox).toBeChecked();
    expect(mockCompleteWeeklyGoal).toHaveBeenCalled();
  });

  it('allows deleting goals', () => {
    render(<WeeklyGoals />);
    const deleteButtons = screen.getAllByLabelText('delete');
    const firstGoalText = screen.getByText(
      'Write for at least 30 minutes each day'
    );

    fireEvent.click(deleteButtons[0]);
    expect(firstGoalText).not.toBeInTheDocument();
  });

  it('applies correct styling to completed goals', () => {
    render(<WeeklyGoals />);
    const firstGoalCheckbox = screen.getAllByRole('checkbox')[0];
    const firstGoalListItem = screen
      .getByText('Write for at least 30 minutes each day')
      .closest('li');

    fireEvent.click(firstGoalCheckbox);
    expect(firstGoalListItem).toHaveStyle({
      textDecoration: 'line-through',
    });
  });

  it('clears input after adding a goal', () => {
    render(<WeeklyGoals />);
    const input = screen.getByPlaceholderText('Add a new goal');
    const addButton = screen.getByText('Add');

    fireEvent.change(input, { target: { value: 'New test goal' } });
    fireEvent.click(addButton);

    expect(input).toHaveValue('');
  });

  it('handles form submission', () => {
    render(<WeeklyGoals />);
    const input = screen.getByPlaceholderText('Add a new goal');
    const form = input.closest('form');

    fireEvent.change(input, { target: { value: 'New test goal' } });
    fireEvent.submit(form!);

    expect(screen.getByText('New test goal')).toBeInTheDocument();
    expect(input).toHaveValue('');
  });

  it('only calls completeWeeklyGoal when completing (not uncompleting) a goal', () => {
    render(<WeeklyGoals />);
    const firstGoalCheckbox = screen.getAllByRole('checkbox')[0];

    // Complete goal
    fireEvent.click(firstGoalCheckbox);
    expect(mockCompleteWeeklyGoal).toHaveBeenCalledTimes(1);

    // Uncomplete goal
    fireEvent.click(firstGoalCheckbox);
    expect(mockCompleteWeeklyGoal).toHaveBeenCalledTimes(1);
  });
});
