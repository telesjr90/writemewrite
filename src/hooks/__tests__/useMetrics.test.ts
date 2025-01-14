import { act, renderHook } from '@testing-library/react';
import { metricsService } from '../../services/metrics';
import { useMetrics } from '../useMetrics';

jest.mock('../../services/metrics', () => ({
  metricsService: {
    getMetrics: jest.fn(),
    startSession: jest.fn(),
    endSession: jest.fn(),
    updateWordCount: jest.fn(),
    updateChapterProgress: jest.fn(),
    completeWeeklyGoal: jest.fn(),
    setTargets: jest.fn(),
    resetDaily: jest.fn(),
    resetWeekly: jest.fn(),
    getWordCountHistory: jest.fn(),
  },
}));

describe('useMetrics', () => {
  const mockMetrics = {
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

  beforeEach(() => {
    jest.clearAllMocks();
    (metricsService.getMetrics as jest.Mock).mockReturnValue(mockMetrics);
  });

  it('initializes with current metrics', () => {
    const { result } = renderHook(() => useMetrics());
    expect(result.current.metrics).toEqual(mockMetrics);
  });

  it('updates metrics when event is dispatched', () => {
    const { result } = renderHook(() => useMetrics());

    const updatedMetrics = {
      ...mockMetrics,
      dailyWordCount: {
        current: 600,
        target: 1000,
      },
    };

    act(() => {
      window.dispatchEvent(
        new CustomEvent('metricsUpdate', { detail: updatedMetrics })
      );
    });

    expect(result.current.metrics).toEqual(updatedMetrics);
  });

  describe('Session Management', () => {
    it('manages session state correctly', () => {
      const { result } = renderHook(() => useMetrics());

      expect(result.current.isSessionActive).toBe(false);

      act(() => {
        result.current.startSession();
      });

      expect(result.current.isSessionActive).toBe(true);
      expect(metricsService.startSession).toHaveBeenCalled();

      act(() => {
        result.current.endSession();
      });

      expect(result.current.isSessionActive).toBe(false);
      expect(metricsService.endSession).toHaveBeenCalled();
    });
  });

  describe('Metrics Updates', () => {
    it('updates word count', () => {
      const { result } = renderHook(() => useMetrics());

      act(() => {
        result.current.updateWordCount(750);
      });

      expect(metricsService.updateWordCount).toHaveBeenCalledWith(750);
    });

    it('updates chapter progress', () => {
      const { result } = renderHook(() => useMetrics());

      act(() => {
        result.current.updateChapterProgress(4, 10);
      });

      expect(metricsService.updateChapterProgress).toHaveBeenCalledWith(4, 10);
    });

    it('completes weekly goal', () => {
      const { result } = renderHook(() => useMetrics());

      act(() => {
        result.current.completeWeeklyGoal();
      });

      expect(metricsService.completeWeeklyGoal).toHaveBeenCalled();
    });
  });

  describe('Target Management', () => {
    it('sets targets correctly', () => {
      const { result } = renderHook(() => useMetrics());
      const newTargets = {
        dailyWordCount: 2000,
        writingTime: 180,
        weeklyGoals: 7,
      };

      act(() => {
        result.current.setTargets(newTargets);
      });

      expect(metricsService.setTargets).toHaveBeenCalledWith(newTargets);
    });
  });

  describe('Reset Functions', () => {
    it('resets daily metrics', () => {
      const { result } = renderHook(() => useMetrics());

      act(() => {
        result.current.resetDaily();
      });

      expect(metricsService.resetDaily).toHaveBeenCalled();
    });

    it('resets weekly metrics', () => {
      const { result } = renderHook(() => useMetrics());

      act(() => {
        result.current.resetWeekly();
      });

      expect(metricsService.resetWeekly).toHaveBeenCalled();
    });
  });

  describe('History Access', () => {
    it('retrieves word count history', () => {
      const mockHistory = [
        { timestamp: 1000, count: 100 },
        { timestamp: 2000, count: 200 },
      ];
      (metricsService.getWordCountHistory as jest.Mock).mockReturnValue(
        mockHistory
      );

      const { result } = renderHook(() => useMetrics());
      const history = result.current.getWordCountHistory();

      expect(history).toEqual(mockHistory);
      expect(metricsService.getWordCountHistory).toHaveBeenCalled();
    });
  });

  describe('Cleanup', () => {
    it('removes event listener on unmount', () => {
      const { unmount } = renderHook(() => useMetrics());
      const removeEventListenerSpy = jest.spyOn(window, 'removeEventListener');

      unmount();

      expect(removeEventListenerSpy).toHaveBeenCalledWith(
        'metricsUpdate',
        expect.any(Function)
      );
    });
  });
});
