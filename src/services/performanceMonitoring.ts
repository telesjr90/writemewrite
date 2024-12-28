import { monitoring } from './monitoring';
import { metricsConfig } from '../config/monitoring';

export class PerformanceMonitoring {
  private static instance: PerformanceMonitoring;
  private metrics: {
    requestTimes: number[];
    errorCount: number;
    totalRequests: number;
    memoryUsage: number[];
    cpuUsage: number[];
  };

  private constructor() {
    this.metrics = {
      requestTimes: [],
      errorCount: 0,
      totalRequests: 0,
      memoryUsage: [],
      cpuUsage: []
    };
  }

  static getInstance(): PerformanceMonitoring {
    if (!PerformanceMonitoring.instance) {
      PerformanceMonitoring.instance = new PerformanceMonitoring();
    }
    return PerformanceMonitoring.instance;
  }

  trackRequestTime(startTime: number): void {
    const duration = Date.now() - startTime;
    this.metrics.requestTimes.push(duration);
    this.metrics.totalRequests++;

    if (duration > metricsConfig.performance.slowThreshold) {
      monitoring.recordMetric('responseTime', duration);
    }

    // Keep only last 1000 requests for memory efficiency
    if (this.metrics.requestTimes.length > 1000) {
      this.metrics.requestTimes.shift();
    }
  }

  trackError(): void {
    this.metrics.errorCount++;
    const errorRate = this.metrics.errorCount / this.metrics.totalRequests;
    
    if (errorRate > metricsConfig.performance.errorThreshold) {
      monitoring.recordMetric('errorRate', errorRate);
    }
  }

  trackMemoryUsage(): void {
    const used = process.memoryUsage();
    const heapUsed = used.heapUsed / used.heapTotal;
    this.metrics.memoryUsage.push(heapUsed);

    if (heapUsed > metricsConfig.performance.memoryThreshold) {
      monitoring.recordMetric('memoryUsage', heapUsed);
    }

    // Keep only last 100 measurements
    if (this.metrics.memoryUsage.length > 100) {
      this.metrics.memoryUsage.shift();
    }
  }

  trackCPUUsage(): void {
    const startUsage = process.cpuUsage();
    setTimeout(() => {
      const endUsage = process.cpuUsage(startUsage);
      const totalUsage = (endUsage.user + endUsage.system) / 1000000; // Convert to seconds
      this.metrics.cpuUsage.push(totalUsage);

      if (totalUsage > metricsConfig.resources.cpuUsageThreshold) {
        monitoring.recordMetric('cpuUsage', totalUsage);
      }

      // Keep only last 100 measurements
      if (this.metrics.cpuUsage.length > 100) {
        this.metrics.cpuUsage.shift();
      }
    }, 100);
  }

  getPerformanceMetrics() {
    const avgResponseTime = this.metrics.requestTimes.reduce((a, b) => a + b, 0) / this.metrics.requestTimes.length;
    const errorRate = this.metrics.errorCount / this.metrics.totalRequests;
    const avgMemoryUsage = this.metrics.memoryUsage.reduce((a, b) => a + b, 0) / this.metrics.memoryUsage.length;
    const avgCPUUsage = this.metrics.cpuUsage.reduce((a, b) => a + b, 0) / this.metrics.cpuUsage.length;

    return {
      averageResponseTime: avgResponseTime,
      errorRate,
      totalRequests: this.metrics.totalRequests,
      errorCount: this.metrics.errorCount,
      memoryUsage: avgMemoryUsage,
      cpuUsage: avgCPUUsage,
      slowRequests: this.metrics.requestTimes.filter(t => t > metricsConfig.performance.slowThreshold).length
    };
  }

  resetMetrics(): void {
    this.metrics = {
      requestTimes: [],
      errorCount: 0,
      totalRequests: 0,
      memoryUsage: [],
      cpuUsage: []
    };
  }
}

export const performanceMonitoring = PerformanceMonitoring.getInstance(); 