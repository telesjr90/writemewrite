import { act, renderHook } from '@testing-library/react';
import { useMetrics } from './useMetrics';

describe('useMetrics', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('initializes with default metrics when no stored data exists', () => {
    const { result } = renderHook(() => useMetrics());

    expect(result.current.metrics).toEqual({
      dailyWordCount: { target: 1000, current: 0 },
      writingTime: { target: 60, current: 0 },
      weeklyGoals: { total: 5, completed: 0 },
    });
  });

  it('loads metrics from localStorage if available', () => {
    const storedMetrics = {
      dailyWordCount: { target: 2000, current: 500 },
      writingTime: { target: 120, current: 30 },
      weeklyGoals: { total: 7, completed: 2 },
    };
    localStorage.setItem('writing_metrics', JSON.stringify(storedMetrics));

    const { result } = renderHook(() => useMetrics());

    expect(result.current.metrics).toEqual(storedMetrics);
  });

  it('updates targets correctly', () => {
    const { result } = renderHook(() => useMetrics());

    act(() => {
      result.current.setTargets({
        dailyWordCount: 2000,
        writingTime: 120,
        weeklyGoals: 7,
      });
    });

    expect(result.current.metrics.dailyWordCount.target).toBe(2000);
    expect(result.current.metrics.writingTime.target).toBe(120);
    expect(result.current.metrics.weeklyGoals.total).toBe(7);
  });

  it('updates word count correctly', () => {
    const { result } = renderHook(() => useMetrics());

    act(() => {
      result.current.updateWordCount(500);
    });

    expect(result.current.metrics.dailyWordCount.current).toBe(500);
  });

  it('updates writing time correctly', () => {
    const { result } = renderHook(() => useMetrics());

    act(() => {
      result.current.updateWritingTime(30);
    });

    expect(result.current.metrics.writingTime.current).toBe(30);
  });

  it('completes weekly goals correctly', () => {
    const { result } = renderHook(() => useMetrics());

    act(() => {
      result.current.completeWeeklyGoal();
    });

    expect(result.current.metrics.weeklyGoals.completed).toBe(1);
  });

  it('does not exceed total weekly goals when completing', () => {
    const { result } = renderHook(() => useMetrics());

    act(() => {
      // Try to complete more goals than the total
      for (let i = 0; i < 10; i++) {
        result.current.completeWeeklyGoal();
      }
    });

    expect(result.current.metrics.weeklyGoals.completed).toBe(
      result.current.metrics.weeklyGoals.total
    );
  });

  it('resets daily metrics correctly', () => {
    const { result } = renderHook(() => useMetrics());

    act(() => {
      result.current.updateWordCount(500);
      result.current.updateWritingTime(30);
      result.current.resetDaily();
    });

    expect(result.current.metrics.dailyWordCount.current).toBe(0);
    expect(result.current.metrics.writingTime.current).toBe(0);
  });

  it('resets weekly goals correctly', () => {
    const { result } = renderHook(() => useMetrics());

    act(() => {
      result.current.completeWeeklyGoal();
      result.current.resetWeekly();
    });

    expect(result.current.metrics.weeklyGoals.completed).toBe(0);
  });

  it('persists changes to localStorage', () => {
    const { result } = renderHook(() => useMetrics());

    act(() => {
      result.current.updateWordCount(500);
      result.current.updateWritingTime(30);
      result.current.completeWeeklyGoal();
    });

    const storedMetrics = JSON.parse(localStorage.getItem('writing_metrics')!);
    expect(storedMetrics).toEqual(result.current.metrics);
  });
});
