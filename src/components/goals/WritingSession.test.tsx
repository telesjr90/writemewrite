import '@testing-library/jest-dom';
import { fireEvent, render, screen } from '@testing-library/react';
import { act } from 'react-dom/test-utils';
import { useMetrics } from '../../hooks/useMetrics';
import { WritingSession } from './WritingSession';

// Mock the useMetrics hook
jest.mock('../../hooks/useMetrics', () => ({
  useMetrics: jest.fn(),
}));

describe('WritingSession', () => {
  const mockMetrics = {
    dailyWordCount: { target: 1000, current: 500 },
    writingTime: { target: 60, current: 30 },
    weeklyGoals: { total: 5, completed: 2 },
  };

  const mockUpdateWordCount = jest.fn();
  const mockUpdateWritingTime = jest.fn();

  beforeEach(() => {
    jest.useFakeTimers();
    (useMetrics as jest.Mock).mockReturnValue({
      metrics: mockMetrics,
      updateWordCount: mockUpdateWordCount,
      updateWritingTime: mockUpdateWritingTime,
    });
  });

  afterEach(() => {
    jest.clearAllMocks();
    jest.useRealTimers();
  });

  it('renders the component title', () => {
    render(<WritingSession />);
    expect(screen.getByText('Writing Session')).toBeInTheDocument();
  });

  it('allows word count input', () => {
    render(<WritingSession />);
    const input = screen.getByRole('spinbutton');
    fireEvent.change(input, { target: { value: '1000' } });
    expect(input).toHaveValue(1000);
  });

  it('displays session statistics', () => {
    render(<WritingSession />);
    expect(screen.getByText('Session Statistics')).toBeInTheDocument();
    expect(screen.getByText('Time: 0 minutes')).toBeInTheDocument();
    expect(screen.getByText('Words Written: 0')).toBeInTheDocument();
    expect(screen.getByText('Words per Minute: 0.0')).toBeInTheDocument();
  });

  it('handles starting and ending a session', () => {
    render(<WritingSession />);
    const startButton = screen.getByText('Start Session');
    const endButton = screen.getByText('End Session');
    const input = screen.getByRole('spinbutton');

    // Initial state
    expect(startButton).not.toBeDisabled();
    expect(endButton).toBeDisabled();

    // Start session
    fireEvent.change(input, { target: { value: '1000' } });
    fireEvent.click(startButton);
    expect(startButton).toBeDisabled();
    expect(endButton).not.toBeDisabled();

    // Update word count during session
    fireEvent.change(input, { target: { value: '1500' } });

    // End session
    fireEvent.click(endButton);
    expect(startButton).not.toBeDisabled();
    expect(endButton).toBeDisabled();
    expect(mockUpdateWordCount).toHaveBeenCalledWith(1000); // 500 (current) + 500 (delta)
  });

  it('updates writing time during active session', () => {
    render(<WritingSession />);
    const startButton = screen.getByText('Start Session');

    fireEvent.click(startButton);

    // Advance timer by one minute
    act(() => {
      jest.advanceTimersByTime(60000);
    });

    expect(mockUpdateWritingTime).toHaveBeenCalledWith(31); // 30 (current) + 1
  });

  it('calculates words per minute correctly', () => {
    render(<WritingSession />);
    const startButton = screen.getByText('Start Session');
    const input = screen.getByRole('spinbutton');

    // Set initial word count and start session
    fireEvent.change(input, { target: { value: '1000' } });
    fireEvent.click(startButton);

    // Advance timer by two minutes and update word count
    act(() => {
      jest.advanceTimersByTime(120000);
    });
    fireEvent.change(input, { target: { value: '1200' } });

    // 200 words in 2 minutes = 100 words per minute
    expect(screen.getByText('Words per Minute: 100.0')).toBeInTheDocument();
  });

  it('does not update metrics when word count decreases', () => {
    render(<WritingSession />);
    const startButton = screen.getByText('Start Session');
    const endButton = screen.getByText('End Session');
    const input = screen.getByRole('spinbutton');

    // Set initial word count and start session
    fireEvent.change(input, { target: { value: '1000' } });
    fireEvent.click(startButton);

    // Decrease word count
    fireEvent.change(input, { target: { value: '800' } });
    fireEvent.click(endButton);

    expect(mockUpdateWordCount).not.toHaveBeenCalled();
  });

  it('resets session statistics when starting a new session', () => {
    render(<WritingSession />);
    const startButton = screen.getByText('Start Session');
    const endButton = screen.getByText('End Session');
    const input = screen.getByRole('spinbutton');

    // First session
    fireEvent.change(input, { target: { value: '1000' } });
    fireEvent.click(startButton);
    act(() => {
      jest.advanceTimersByTime(60000);
    });
    fireEvent.change(input, { target: { value: '1200' } });
    fireEvent.click(endButton);

    // Second session
    fireEvent.click(startButton);
    expect(screen.getByText('Time: 0 minutes')).toBeInTheDocument();
    expect(screen.getByText('Words Written: 0')).toBeInTheDocument();
    expect(screen.getByText('Words per Minute: 0.0')).toBeInTheDocument();
  });

  it('persists session data between reloads', () => {
    const { unmount } = render(<WritingSession />);
    const input = screen.getByRole('spinbutton');
    fireEvent.change(input, { target: { value: '1000' } });

    // Simulate component reload
    unmount();
    render(<WritingSession />);
    expect(screen.getByRole('spinbutton')).toHaveValue(1000);
  });

  it('integrates with analysis system', async () => {
    render(<WritingSession />);
    const textArea = screen.getByRole('textbox');

    await act(async () => {
      fireEvent.change(textArea, { target: { value: 'Test writing content' } });
      // Wait for analysis debounce
      jest.advanceTimersByTime(1000);
    });

    expect(mockUpdateWordCount).toHaveBeenCalledWith(3); // "Test writing content" = 3 words
  });

  it('handles error states gracefully', async () => {
    // Mock an error in metrics update
    mockUpdateWordCount.mockRejectedValueOnce(new Error('Failed to update'));

    render(<WritingSession />);
    const input = screen.getByRole('spinbutton');

    await act(async () => {
      fireEvent.change(input, { target: { value: '1000' } });
    });

    expect(screen.getByText('Error updating word count')).toBeInTheDocument();
  });

  it('meets performance requirements', async () => {
    const startTime = performance.now();

    render(<WritingSession />);
    const input = screen.getByRole('spinbutton');

    await act(async () => {
      fireEvent.change(input, { target: { value: '1000' } });
    });

    const endTime = performance.now();
    expect(endTime - startTime).toBeLessThan(100); // Should render in < 100ms
  });
});
