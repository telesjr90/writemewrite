import { render } from '@testing-library/react';
import React from 'react';
import { PerformanceMetric, ProgressDashboard } from '../ProgressDashboard';

describe('ProgressDashboard Performance', () => {
  // Helper to create large datasets
  const createMetrics = (count: number): PerformanceMetric[] => {
    return Array.from({ length: count }, (_, i) => ({
      id: `metric-${i}`,
      name: `Metric ${i}`,
      value: Math.random() * 100,
      target: 100,
      unit: 'units',
      category: ['speed', 'memory', 'cpu', 'other'][i % 4] as 'speed' | 'memory' | 'cpu' | 'other',
    }));
  };

  // Helper to measure render time
  const measureRenderTime = (component: React.ReactElement): number => {
    const start = performance.now();
    const { unmount } = render(component);
    const end = performance.now();
    unmount();
    return end - start;
  };

  it('renders quickly with small dataset', () => {
    const metrics = createMetrics(10);
    const renderTime = measureRenderTime(<ProgressDashboard metrics={metrics} />);
    expect(renderTime).toBeLessThan(100); // Should render in less than 100ms
  });

  it('renders efficiently with large dataset', () => {
    const metrics = createMetrics(100);
    const renderTime = measureRenderTime(<ProgressDashboard metrics={metrics} />);
    expect(renderTime).toBeLessThan(200); // Should render in less than 200ms
  });

  it('updates efficiently when metrics change', () => {
    const { rerender } = render(<ProgressDashboard metrics={createMetrics(50)} />);

    const start = performance.now();
    rerender(<ProgressDashboard metrics={createMetrics(50)} />);
    const end = performance.now();

    expect(end - start).toBeLessThan(50); // Updates should be faster than initial render
  });

  it('maintains consistent performance across rerenders', () => {
    const metrics = createMetrics(50);
    const { rerender } = render(<ProgressDashboard metrics={metrics} />);

    const renderTimes: number[] = [];

    // Measure 5 consecutive rerenders
    for (let i = 0; i < 5; i++) {
      const start = performance.now();
      rerender(<ProgressDashboard metrics={metrics} />);
      const end = performance.now();
      renderTimes.push(end - start);
    }

    // Calculate standard deviation
    const average = renderTimes.reduce((a, b) => a + b) / renderTimes.length;
    const variance = renderTimes.reduce((a, b) => a + Math.pow(b - average, 2), 0) / renderTimes.length;
    const stdDev = Math.sqrt(variance);

    expect(stdDev).toBeLessThan(10); // Render times should be consistent
  });

  it('handles rapid metric updates efficiently', async () => {
    const { rerender } = render(<ProgressDashboard metrics={createMetrics(50)} />);
    const updateTimes: number[] = [];

    // Simulate rapid updates
    for (let i = 0; i < 10; i++) {
      const start = performance.now();
      rerender(<ProgressDashboard metrics={createMetrics(50)} />);
      const end = performance.now();
      updateTimes.push(end - start);
      await new Promise(resolve => setTimeout(resolve, 16)); // Simulate 60fps
    }

    const maxUpdateTime = Math.max(...updateTimes);
    expect(maxUpdateTime).toBeLessThan(16); // Should update within one frame
  });

  it('maintains memory efficiency', () => {
    const metrics = createMetrics(100);
    const instances: Array<() => void> = [];
    const initialMemory = process.memoryUsage().heapUsed;

    // Create and destroy multiple instances
    for (let i = 0; i < 100; i++) {
      const { unmount } = render(<ProgressDashboard metrics={metrics} />);
      instances.push(unmount);
    }

    // Cleanup
    instances.forEach(unmount => unmount());

    const finalMemory = process.memoryUsage().heapUsed;
    const memoryDiff = finalMemory - initialMemory;

    // Memory increase should be reasonable
    expect(memoryDiff).toBeLessThan(5 * 1024 * 1024); // Less than 5MB increase
  });
});
