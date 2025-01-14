import { renderHook, act } from '@testing-library/react-hooks';
import { useAnimation } from '../useAnimation';
import { AnimationManager } from '../../animation/AnimationManager';

jest.mock('../../animation/AnimationManager', () => ({
  AnimationManager: {
    getInstance: jest.fn(() => ({
      startAnimation: jest.fn(),
      pauseAnimation: jest.fn(),
      resumeAnimation: jest.fn(),
      stopAnimation: jest.fn(),
      getMetrics: jest.fn(),
    })),
  },
}));

describe('useAnimation', () => {
  const mockOptions = {
    elementId: 'test-element',
    duration: 1000,
    easing: 'linear' as const,
    keyframes: [
      { transform: 'translateX(0px)' },
      { transform: 'translateX(100px)' },
    ],
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should return animation control functions', () => {
    const { result } = renderHook(() => useAnimation(mockOptions));

    expect(result.current).toEqual(
      expect.objectContaining({
        start: expect.any(Function),
        pause: expect.any(Function),
        resume: expect.any(Function),
        stop: expect.any(Function),
        getMetrics: expect.any(Function),
        isRunning: expect.any(Boolean),
      })
    );
  });

  it('should start animation when called', () => {
    const { result } = renderHook(() => useAnimation(mockOptions));
    const manager = AnimationManager.getInstance();

    act(() => {
      result.current.start();
    });

    expect(manager.startAnimation).toHaveBeenCalledWith(
      mockOptions.elementId,
      mockOptions.keyframes,
      mockOptions
    );
    expect(result.current.isRunning).toBe(true);
  });

  it('should pause animation when called', () => {
    const { result } = renderHook(() => useAnimation(mockOptions));
    const manager = AnimationManager.getInstance();

    act(() => {
      result.current.start();
      result.current.pause();
    });

    expect(manager.pauseAnimation).toHaveBeenCalledWith(mockOptions.elementId);
    expect(result.current.isRunning).toBe(false);
  });

  it('should resume animation when called', () => {
    const { result } = renderHook(() => useAnimation(mockOptions));
    const manager = AnimationManager.getInstance();

    act(() => {
      result.current.start();
      result.current.pause();
      result.current.resume();
    });

    expect(manager.resumeAnimation).toHaveBeenCalledWith(mockOptions.elementId);
    expect(result.current.isRunning).toBe(true);
  });

  it('should stop animation when called', () => {
    const { result } = renderHook(() => useAnimation(mockOptions));
    const manager = AnimationManager.getInstance();

    act(() => {
      result.current.start();
      result.current.stop();
    });

    expect(manager.stopAnimation).toHaveBeenCalledWith(mockOptions.elementId);
    expect(result.current.isRunning).toBe(false);
  });

  it('should get metrics when called', () => {
    const { result } = renderHook(() => useAnimation(mockOptions));
    const manager = AnimationManager.getInstance();
    const mockMetrics = {
      frameCount: 10,
      averageFrameTime: 16.67,
      droppedFrames: 0,
      totalTime: 166.7,
    };

    (manager.getMetrics as jest.Mock).mockReturnValue(mockMetrics);

    const metrics = result.current.getMetrics();

    expect(manager.getMetrics).toHaveBeenCalledWith(mockOptions.elementId);
    expect(metrics).toEqual(mockMetrics);
  });

  it('should auto-start animation when autoStart is true', () => {
    const { result } = renderHook(() =>
      useAnimation({ ...mockOptions, autoStart: true })
    );
    const manager = AnimationManager.getInstance();

    expect(manager.startAnimation).toHaveBeenCalledWith(
      mockOptions.elementId,
      mockOptions.keyframes,
      expect.objectContaining({ autoStart: true })
    );
    expect(result.current.isRunning).toBe(true);
  });

  it('should cleanup animation on unmount when running', () => {
    const { result, unmount } = renderHook(() => useAnimation(mockOptions));
    const manager = AnimationManager.getInstance();

    act(() => {
      result.current.start();
    });

    unmount();

    expect(manager.stopAnimation).toHaveBeenCalledWith(mockOptions.elementId);
  });

  it('should not cleanup animation on unmount when not running', () => {
    const { unmount } = renderHook(() => useAnimation(mockOptions));
    const manager = AnimationManager.getInstance();

    unmount();

    expect(manager.stopAnimation).not.toHaveBeenCalled();
  });
}); 