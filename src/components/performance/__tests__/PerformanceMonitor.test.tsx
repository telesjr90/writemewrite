import { render } from '@testing-library/react';
import { PerformanceMonitor } from '../PerformanceMonitor';

// Mock the Performance API
const mockPerformanceObserver = jest.fn();
const mockDisconnect = jest.fn();
const mockObserve = jest.fn();

class MockPerformanceObserver {
  constructor(callback: any) {
    mockPerformanceObserver(callback);
  }
  observe = mockObserve;
  disconnect = mockDisconnect;
}

// Mock performance API
const mockGetEntriesByType = jest.fn();
const mockNow = jest.fn();

describe('PerformanceMonitor', () => {
  beforeAll(() => {
    // @ts-ignore
    global.PerformanceObserver = MockPerformanceObserver;
    // @ts-ignore
    global.performance.getEntriesByType = mockGetEntriesByType;
    // @ts-ignore
    global.performance.now = mockNow;
    // @ts-ignore
    global.requestAnimationFrame = (cb: Function) => setTimeout(cb, 0);
  });

  beforeEach(() => {
    jest.clearAllMocks();
    mockGetEntriesByType.mockReturnValue([
      { name: 'first-paint', startTime: 100 },
    ]);
    mockNow.mockReturnValue(1000);
  });

  it('initializes and sets up performance observers', () => {
    render(<PerformanceMonitor />);
    expect(mockPerformanceObserver).toHaveBeenCalled();
    expect(mockObserve).toHaveBeenCalledWith({ entryTypes: ['layout-shift'] });
    expect(mockObserve).toHaveBeenCalledWith({ entryTypes: ['first-input'] });
  });

  it('cleans up observers on unmount', () => {
    const { unmount } = render(<PerformanceMonitor />);
    unmount();
    expect(mockDisconnect).toHaveBeenCalled();
  });

  it('calls onMetricsUpdate with initial metrics', () => {
    const onMetricsUpdate = jest.fn();
    render(<PerformanceMonitor onMetricsUpdate={onMetricsUpdate} />);

    expect(onMetricsUpdate).toHaveBeenCalledWith(
      expect.objectContaining({
        firstPaint: 100,
        timeToInteractive: 0,
        layoutShift: 0,
        frameRate: 0,
      })
    );
  });

  it('handles performance observer errors gracefully', () => {
    const consoleSpy = jest.spyOn(console, 'error').mockImplementation();
    mockObserve.mockImplementation(() => {
      throw new Error('Observer error');
    });

    render(<PerformanceMonitor />);

    expect(consoleSpy).toHaveBeenCalledWith(
      'Performance monitoring error:',
      expect.any(Error)
    );

    consoleSpy.mockRestore();
  });

  it('updates metrics when layout shift occurs', () => {
    const onMetricsUpdate = jest.fn();
    render(<PerformanceMonitor onMetricsUpdate={onMetricsUpdate} />);

    // Simulate layout shift
    const layoutShiftCallback = mockPerformanceObserver.mock.calls[0][0];
    layoutShiftCallback({
      getEntries: () => [
        {
          hadRecentInput: false,
          value: 0.05,
        },
      ],
    });

    expect(onMetricsUpdate).toHaveBeenCalledWith(
      expect.objectContaining({
        layoutShift: 0.05,
      })
    );
  });

  it('updates metrics when first input occurs', () => {
    const onMetricsUpdate = jest.fn();
    render(<PerformanceMonitor onMetricsUpdate={onMetricsUpdate} />);

    // Simulate first input
    const firstInputCallback = mockPerformanceObserver.mock.calls[1][0];
    firstInputCallback({
      getEntries: () => [
        {
          processingStart: 150,
          startTime: 100,
        },
      ],
    });

    expect(onMetricsUpdate).toHaveBeenCalledWith(
      expect.objectContaining({
        timeToInteractive: 50,
      })
    );
  });
});
