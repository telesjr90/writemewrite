import { PerformanceMetric } from '../types/performance';

export class PerformanceMetricsCollector {
  private metrics: PerformanceMetric[] = [];
  private static instance: PerformanceMetricsCollector;

  private constructor() {}

  static getInstance(): PerformanceMetricsCollector {
    if (!PerformanceMetricsCollector.instance) {
      PerformanceMetricsCollector.instance = new PerformanceMetricsCollector();
    }
    return PerformanceMetricsCollector.instance;
  }

  collectMetric(metric: PerformanceMetric) {
    this.metrics.push({
      ...metric,
      timestamp: new Date().toISOString()
    });

    // Optionally send metrics to analytics service
    this.sendToAnalytics(metric);
  }

  getMetrics(operation?: string): PerformanceMetric[] {
    if (operation) {
      return this.metrics.filter(m => m.operation === operation);
    }
    return this.metrics;
  }

  getAverageMetrics(operation: string): {
    averageDuration: number;
    averageMemoryUsage: number;
  } {
    const operationMetrics = this.getMetrics(operation);
    
    if (operationMetrics.length === 0) {
      return { averageDuration: 0, averageMemoryUsage: 0 };
    }

    const totalDuration = operationMetrics.reduce((sum, m) => sum + (m.duration || 0), 0);
    const totalMemory = operationMetrics.reduce((sum, m) => 
      sum + (m.memory?.usedJSHeapSize || 0), 0);

    return {
      averageDuration: totalDuration / operationMetrics.length,
      averageMemoryUsage: totalMemory / operationMetrics.length
    };
  }

  private sendToAnalytics(metric: PerformanceMetric) {
    // Implementation for sending metrics to analytics service
    console.log('Sending metric to analytics:', metric);
  }
} 