import React from 'react';

/**
 * Performance monitoring utility for tracking component and operation performance.
 */
export class PerformanceMonitor {
  private static instance: PerformanceMonitor;
  private metrics: Map<string, PerformanceMetric>;
  private observer: PerformanceObserver | null = null;

  private constructor() {
    this.metrics = new Map();
    this.setupObserver();
  }

  /**
   * Get the singleton instance of the performance monitor.
   */
  public static getInstance(): PerformanceMonitor {
    if (!PerformanceMonitor.instance) {
      PerformanceMonitor.instance = new PerformanceMonitor();
    }
    return PerformanceMonitor.instance;
  }

  /**
   * Start measuring a performance metric.
   * @param id - Unique identifier for the metric
   * @param category - Category of the metric (e.g., 'render', 'operation')
   */
  public startMeasure(id: string, category: string): void {
    performance.mark(`${id}-start`);
    this.metrics.set(id, {
      id,
      category,
      startTime: performance.now(),
      duration: 0,
      completed: false
    });
  }

  /**
   * End measuring a performance metric.
   * @param id - Unique identifier for the metric
   */
  public endMeasure(id: string): void {
    const metric = this.metrics.get(id);
    if (!metric) return;

    performance.mark(`${id}-end`);
    performance.measure(id, `${id}-start`, `${id}-end`);

    metric.duration = performance.now() - metric.startTime;
    metric.completed = true;

    this.checkThresholds(metric);
  }

  /**
   * Get all metrics matching a category.
   * @param category - Category to filter by
   */
  public getMetricsByCategory(category: string): PerformanceMetric[] {
    return Array.from(this.metrics.values())
      .filter(metric => metric.category === category);
  }

  /**
   * Clear all metrics.
   */
  public clearMetrics(): void {
    this.metrics.clear();
    performance.clearMarks();
    performance.clearMeasures();
  }

  private setupObserver(): void {
    if (typeof window === 'undefined') return;

    this.observer = new PerformanceObserver((list) => {
      list.getEntries().forEach(entry => {
        if (entry.entryType === 'measure') {
          console.debug(`Performance Measure - ${entry.name}: ${entry.duration}ms`);
        }
      });
    });

    this.observer.observe({ entryTypes: ['measure'] });
  }

  private checkThresholds(metric: PerformanceMetric): void {
    const thresholds = {
      render: 100, // 100ms for render operations
      operation: 1000, // 1000ms for general operations
      analysis: 2000 // 2000ms for analysis operations
    };

    const threshold = thresholds[metric.category as keyof typeof thresholds] || 1000;
    if (metric.duration > threshold) {
      console.warn(
        `Performance threshold exceeded for ${metric.id} (${metric.category}): ` +
        `${metric.duration}ms (threshold: ${threshold}ms)`
      );
    }
  }

  /**
   * Clean up resources.
   */
  public destroy(): void {
    this.observer?.disconnect();
    this.metrics.clear();
  }
}

/**
 * Performance metric data structure.
 */
interface PerformanceMetric {
  /** Unique identifier for the metric */
  id: string;
  /** Category of the metric */
  category: string;
  /** Start time of the measurement */
  startTime: number;
  /** Duration of the operation in milliseconds */
  duration: number;
  /** Whether the measurement is complete */
  completed: boolean;
}

/**
 * React hook for measuring component performance.
 * @param componentName - Name of the component to measure
 */
export function usePerformanceMonitor(componentName: string) {
  const monitor = PerformanceMonitor.getInstance();

  React.useEffect(() => {
    const id = `${componentName}-${Date.now()}`;
    monitor.startMeasure(id, 'render');

    return () => {
      monitor.endMeasure(id);
    };
  }, [componentName]);

  return monitor;
}
