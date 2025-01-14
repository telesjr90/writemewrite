import { metricsService } from '../metrics';

describe('MetricsService', () => {
  beforeEach(() => {
    // Reset metrics before each test
    metricsService.resetDaily();
    metricsService.resetWeekly();
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  describe('Word Count Tracking', () => {
    it('updates word count correctly', () => {
      metricsService.updateWordCount(500);
      expect(metricsService.getMetrics().dailyWordCount.current).toBe(500);
    });

    it('maintains word count history', () => {
      metricsService.updateWordCount(100);
      jest.advanceTimersByTime(5000); // 5 seconds
      metricsService.updateWordCount(200);

      const history = metricsService.getWordCountHistory();
      expect(history).toHaveLength(2);
      expect(history[0].count).toBe(100);
      expect(history[1].count).toBe(200);
    });
  });

  describe('Chapter Progress', () => {
    it('updates chapter progress correctly', () => {
      metricsService.updateChapterProgress(3, 10);
      const metrics = metricsService.getMetrics();
      expect(metrics.chapterProgress.current).toBe(3);
      expect(metrics.chapterProgress.total).toBe(10);
    });
  });

  describe('Writing Time', () => {
    it('tracks writing session time correctly', () => {
      metricsService.startSession();
      jest.advanceTimersByTime(30 * 60 * 1000); // 30 minutes
      metricsService.endSession();

      expect(metricsService.getMetrics().writingTime.minutes).toBe(30);
    });

    it('handles multiple sessions', () => {
      // First session: 20 minutes
      metricsService.startSession();
      jest.advanceTimersByTime(20 * 60 * 1000);
      metricsService.endSession();

      // Second session: 15 minutes
      metricsService.startSession();
      jest.advanceTimersByTime(15 * 60 * 1000);
      metricsService.endSession();

      expect(metricsService.getMetrics().writingTime.minutes).toBe(35);
    });

    it('ignores endSession if no session is started', () => {
      metricsService.endSession();
      expect(metricsService.getMetrics().writingTime.minutes).toBe(0);
    });
  });

  describe('Weekly Goals', () => {
    it('increments completed goals correctly', () => {
      metricsService.completeWeeklyGoal();
      expect(metricsService.getMetrics().weeklyGoals.completed).toBe(1);
    });

    it('does not exceed total goals', () => {
      const totalGoals = metricsService.getMetrics().weeklyGoals.total;
      for (let i = 0; i <= totalGoals + 1; i++) {
        metricsService.completeWeeklyGoal();
      }
      expect(metricsService.getMetrics().weeklyGoals.completed).toBe(
        totalGoals
      );
    });
  });

  describe('Target Management', () => {
    it('updates targets correctly', () => {
      metricsService.setTargets({
        dailyWordCount: 2000,
        writingTime: 180,
        weeklyGoals: 7,
      });

      const metrics = metricsService.getMetrics();
      expect(metrics.dailyWordCount.target).toBe(2000);
      expect(metrics.writingTime.target).toBe(180);
      expect(metrics.weeklyGoals.total).toBe(7);
    });

    it('handles partial target updates', () => {
      const originalMetrics = metricsService.getMetrics();
      metricsService.setTargets({ dailyWordCount: 1500 });

      const updatedMetrics = metricsService.getMetrics();
      expect(updatedMetrics.dailyWordCount.target).toBe(1500);
      expect(updatedMetrics.writingTime.target).toBe(
        originalMetrics.writingTime.target
      );
      expect(updatedMetrics.weeklyGoals.total).toBe(
        originalMetrics.weeklyGoals.total
      );
    });
  });

  describe('Reset Functions', () => {
    it('resets daily metrics correctly', () => {
      metricsService.updateWordCount(500);
      metricsService.startSession();
      jest.advanceTimersByTime(60 * 60 * 1000); // 1 hour
      metricsService.endSession();

      metricsService.resetDaily();

      const metrics = metricsService.getMetrics();
      expect(metrics.dailyWordCount.current).toBe(0);
      expect(metrics.writingTime.minutes).toBe(0);
      expect(metricsService.getWordCountHistory()).toHaveLength(0);
    });

    it('resets weekly goals correctly', () => {
      metricsService.completeWeeklyGoal();
      metricsService.completeWeeklyGoal();
      metricsService.resetWeekly();

      expect(metricsService.getMetrics().weeklyGoals.completed).toBe(0);
    });
  });

  describe('Event Emission', () => {
    it('emits metrics update event on changes', () => {
      const listener = jest.fn();
      window.addEventListener('metricsUpdate', listener);

      metricsService.updateWordCount(100);
      expect(listener).toHaveBeenCalledTimes(1);
      expect(listener.mock.calls[0][0].detail.dailyWordCount.current).toBe(100);

      window.removeEventListener('metricsUpdate', listener);
    });
  });
});
