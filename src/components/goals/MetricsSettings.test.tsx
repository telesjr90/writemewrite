import { fireEvent, render, screen } from '@testing-library/react';
import { useMetrics } from '../../hooks/useMetrics';
import { MetricsSettings } from './MetricsSettings';

// Mock the useMetrics hook
jest.mock('../../hooks/useMetrics', () => ({
  useMetrics: jest.fn(),
}));

describe('MetricsSettings', () => {
  const mockMetrics = {
    dailyWordCount: { target: 1000, current: 500 },
    writingTime: { target: 60, current: 30 },
    weeklyGoals: { total: 5, completed: 2 },
  };

  const mockSetTargets = jest.fn();

  beforeEach(() => {
    (useMetrics as jest.Mock).mockReturnValue({
      metrics: mockMetrics,
      setTargets: mockSetTargets,
    });
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('renders with initial values from metrics', () => {
    render(<MetricsSettings />);

    expect(screen.getByLabelText(/Daily Word Count Target/i)).toHaveValue(1000);
    expect(screen.getByLabelText(/Writing Time Target/i)).toHaveValue(60);
    expect(screen.getByLabelText(/Weekly Goals/i)).toHaveValue(5);
  });

  it('updates input values when user types', () => {
    render(<MetricsSettings />);

    const wordCountInput = screen.getByLabelText(/Daily Word Count Target/i);
    fireEvent.change(wordCountInput, { target: { value: '2000' } });
    expect(wordCountInput).toHaveValue(2000);

    const timeInput = screen.getByLabelText(/Writing Time Target/i);
    fireEvent.change(timeInput, { target: { value: '90' } });
    expect(timeInput).toHaveValue(90);

    const goalsInput = screen.getByLabelText(/Weekly Goals/i);
    fireEvent.change(goalsInput, { target: { value: '7' } });
    expect(goalsInput).toHaveValue(7);
  });

  it('calls setTargets with updated values when form is submitted', () => {
    render(<MetricsSettings />);

    const wordCountInput = screen.getByLabelText(/Daily Word Count Target/i);
    const timeInput = screen.getByLabelText(/Writing Time Target/i);
    const goalsInput = screen.getByLabelText(/Weekly Goals/i);

    fireEvent.change(wordCountInput, { target: { value: '2000' } });
    fireEvent.change(timeInput, { target: { value: '90' } });
    fireEvent.change(goalsInput, { target: { value: '7' } });

    const submitButton = screen.getByText(/Save Changes/i);
    fireEvent.click(submitButton);

    expect(mockSetTargets).toHaveBeenCalledWith({
      dailyWordCount: 2000,
      writingTime: 90,
      weeklyGoals: 7,
    });
  });

  it('resets values when reset button is clicked', () => {
    render(<MetricsSettings />);

    const wordCountInput = screen.getByLabelText(/Daily Word Count Target/i);
    const timeInput = screen.getByLabelText(/Writing Time Target/i);
    const goalsInput = screen.getByLabelText(/Weekly Goals/i);

    fireEvent.change(wordCountInput, { target: { value: '2000' } });
    fireEvent.change(timeInput, { target: { value: '90' } });
    fireEvent.change(goalsInput, { target: { value: '7' } });

    const resetButton = screen.getByText(/Reset/i);
    fireEvent.click(resetButton);

    expect(wordCountInput).toHaveValue(1000);
    expect(timeInput).toHaveValue(60);
    expect(goalsInput).toHaveValue(5);
  });

  it('disables buttons when no changes are made', () => {
    render(<MetricsSettings />);

    const saveButton = screen.getByText(/Save Changes/i);
    const resetButton = screen.getByText(/Reset/i);

    expect(saveButton).toBeDisabled();
    expect(resetButton).toBeDisabled();
  });

  it('enables buttons when changes are made', () => {
    render(<MetricsSettings />);

    const wordCountInput = screen.getByLabelText(/Daily Word Count Target/i);
    fireEvent.change(wordCountInput, { target: { value: '2000' } });

    const saveButton = screen.getByText(/Save Changes/i);
    const resetButton = screen.getByText(/Reset/i);

    expect(saveButton).not.toBeDisabled();
    expect(resetButton).not.toBeDisabled();
  });
});
