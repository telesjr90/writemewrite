import { renderHook } from '@testing-library/react';
import { PerformanceMonitor, usePerformanceMonitor } from '../performance';

describe('PerformanceMonitor', () => {
  let monitor: PerformanceMonitor;
  let originalConsole: typeof console;

  beforeEach(() => {
    // Save original console methods
    originalConsole = { ...console };
    // Mock console methods
    console.debug = jest.fn();
    console.info = jest.fn();
    console.warn = jest.fn();
    console.error = jest.fn();

    // Mock performance API
    global.performance = {
      mark: jest.fn(),
      measure: jest.fn(),
      clearMarks: jest.fn(),
      clearMeasures: jest.fn(),
      now: jest.fn().mockReturnValue(100),
    } as unknown as Performance;

    // Get monitor instance
    monitor = PerformanceMonitor.getInstance();
  });

  afterEach(() => {
    // Restore console methods
    console = { ...originalConsole };
    // Clear all mocks
    jest.clearAllMocks();
  });

  describe('getInstance', () => {
    it('should return the same instance on multiple calls', () => {
      const instance1 = PerformanceMonitor.getInstance();
      const instance2 = PerformanceMonitor.getInstance();
      expect(instance1).toBe(instance2);
    });
  });

  describe('startMeasure', () => {
    it('should create a performance mark and store metric', () => {
      monitor.startMeasure('test', 'render');
      expect(performance.mark).toHaveBeenCalledWith('test-start');
    });
  });

  describe('endMeasure', () => {
    beforeEach(() => {
      monitor.startMeasure('test', 'render');
      (performance.now as jest.Mock).mockReturnValue(200);
    });

    it('should create performance measure and mark end', () => {
      monitor.endMeasure('test');
      expect(performance.mark).toHaveBeenCalledWith('test-end');
      expect(performance.measure).toHaveBeenCalledWith('test', 'test-start', 'test-end');
    });

    it('should log warning when duration exceeds threshold', () => {
      (performance.now as jest.Mock).mockReturnValue(1200); // 1100ms duration
      monitor.endMeasure('test');
      expect(console.warn).toHaveBeenCalled();
    });

    it('should not log warning when duration is within threshold', () => {
      (performance.now as jest.Mock).mockReturnValue(150); // 50ms duration
      monitor.endMeasure('test');
      expect(console.warn).not.toHaveBeenCalled();
    });
  });

  describe('getMetricsByCategory', () => {
    beforeEach(() => {
      monitor.startMeasure('test1', 'render');
      monitor.startMeasure('test2', 'operation');
      monitor.startMeasure('test3', 'render');
      (performance.now as jest.Mock).mockReturnValue(200);
      monitor.endMeasure('test1');
      monitor.endMeasure('test2');
      monitor.endMeasure('test3');
    });

    it('should return metrics for specified category', () => {
      const renderMetrics = monitor.getMetricsByCategory('render');
      expect(renderMetrics).toHaveLength(2);
      expect(renderMetrics.every(m => m.category === 'render')).toBe(true);
    });
  });

  describe('clearMetrics', () => {
    beforeEach(() => {
      monitor.startMeasure('test1', 'render');
      monitor.startMeasure('test2', 'operation');
      monitor.endMeasure('test1');
      monitor.endMeasure('test2');
    });

    it('should clear all metrics and performance marks/measures', () => {
      monitor.clearMetrics();
      expect(performance.clearMarks).toHaveBeenCalled();
      expect(performance.clearMeasures).toHaveBeenCalled();
      expect(monitor.getMetricsByCategory('render')).toHaveLength(0);
      expect(monitor.getMetricsByCategory('operation')).toHaveLength(0);
    });
  });

  describe('usePerformanceMonitor hook', () => {
    it('should measure component render time', () => {
      const { result } = renderHook(() => usePerformanceMonitor('TestComponent'));
      expect(performance.mark).toHaveBeenCalledWith(expect.stringContaining('TestComponent'));
    });

    it('should cleanup measurements on unmount', () => {
      const { unmount } = renderHook(() => usePerformanceMonitor('TestComponent'));
      unmount();
      expect(performance.measure).toHaveBeenCalled();
    });
  });
});
