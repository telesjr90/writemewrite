interface MonitorConfig {
  sampleInterval: number;
  retentionPeriod: number;
  alertThresholds: {
    cpu: number;
    memory: number;
    fps: number;
    latency: number;
  };
  enableRealTimeMetrics: boolean;
}

interface PerformanceMetric {
  timestamp: number;
  type: 'cpu' | 'memory' | 'fps' | 'latency' | 'custom';
  value: number;
  metadata?: Record<string, any>;
}

interface MetricSummary {
  min: number;
  max: number;
  avg: number;
  p95: number;
  current: number;
  trend: 'increasing' | 'decreasing' | 'stable';
}

export class PerformanceMonitor {
  private config: MonitorConfig;
  private metrics: Map<string, PerformanceMetric[]>;
  private monitorInterval: NodeJS.Timer | null = null;
  private observers: Set<(metric: PerformanceMetric) => void>;

  constructor(config: Partial<MonitorConfig> = {}) {
    this.config = {
      sampleInterval: 1000, // 1 second
      retentionPeriod: 3600000, // 1 hour
      alertThresholds: {
        cpu: 80, // 80% utilization
        memory: 90, // 90% usage
        fps: 30, // minimum 30 FPS
        latency: 100 // 100ms threshold
      },
      enableRealTimeMetrics: true,
      ...config
    };

    this.metrics = new Map();
    this.observers = new Set();
    this.initialize();
  }

  private initialize(): void {
    if (this.config.enableRealTimeMetrics) {
      this.startMonitoring();
    }
  }

  private startMonitoring(): void {
    this.monitorInterval = setInterval(() => {
      this.collectMetrics();
    }, this.config.sampleInterval);
  }

  private async collectMetrics(): Promise<void> {
    // Collect CPU metrics
    const cpuMetric = await this.measureCPU();
    this.recordMetric('cpu', cpuMetric);

    // Collect memory metrics
    const memoryMetric = await this.measureMemory();
    this.recordMetric('memory', memoryMetric);

    // Collect FPS metrics
    const fpsMetric = await this.measureFPS();
    this.recordMetric('fps', fpsMetric);

    // Collect latency metrics
    const latencyMetric = await this.measureLatency();
    this.recordMetric('latency', latencyMetric);

    // Check thresholds and notify observers
    this.checkThresholds();
  }

  private recordMetric(
    type: PerformanceMetric['type'],
    value: number,
    metadata?: Record<string, any>
  ): void {
    const metric: PerformanceMetric = {
      timestamp: Date.now(),
      type,
      value,
      metadata
    };

    if (!this.metrics.has(type)) {
      this.metrics.set(type, []);
    }

    const metrics = this.metrics.get(type)!;
    metrics.push(metric);

    // Clean up old metrics
    const cutoff = Date.now() - this.config.retentionPeriod;
    while (metrics.length > 0 && metrics[0].timestamp < cutoff) {
      metrics.shift();
    }

    // Notify observers
    this.notifyObservers(metric);
  }

  private async measureCPU(): Promise<number> {
    if (performance.now) {
      const startTime = performance.now();
      const startCPU = await this.getCPUUsage();
      
      await new Promise(resolve => setTimeout(resolve, 100));
      
      const endTime = performance.now();
      const endCPU = await this.getCPUUsage();
      
      return ((endCPU - startCPU) / (endTime - startTime)) * 100;
    }
    return 0;
  }

  private async measureMemory(): Promise<number> {
    if (performance.memory) {
      return (performance.memory.usedJSHeapSize / performance.memory.jsHeapSizeLimit) * 100;
    }
    return 0;
  }

  private async measureFPS(): Promise<number> {
    return new Promise(resolve => {
      requestAnimationFrame(t1 => {
        requestAnimationFrame(t2 => {
          resolve(1000 / (t2 - t1));
        });
      });
    });
  }

  private async measureLatency(): Promise<number> {
    const start = performance.now();
    await new Promise(resolve => setTimeout(resolve, 0));
    return performance.now() - start;
  }

  private async getCPUUsage(): Promise<number> {
    // Implementation would depend on platform/environment
    return 0;
  }

  private checkThresholds(): void {
    const thresholds = this.config.alertThresholds;
    
    for (const [type, metrics] of this.metrics) {
      if (metrics.length === 0) continue;

      const latest = metrics[metrics.length - 1];
      const threshold = thresholds[type as keyof typeof thresholds];

      if (threshold !== undefined) {
        if (
          (type === 'fps' && latest.value < threshold) ||
          (type !== 'fps' && latest.value > threshold)
        ) {
          this.notifyThresholdExceeded(type, latest.value, threshold);
        }
      }
    }
  }

  private notifyThresholdExceeded(
    type: string,
    value: number,
    threshold: number
  ): void {
    const metric: PerformanceMetric = {
      timestamp: Date.now(),
      type: 'custom',
      value,
      metadata: {
        alert: true,
        metricType: type,
        threshold,
        message: `${type} threshold exceeded: ${value} (threshold: ${threshold})`
      }
    };

    this.notifyObservers(metric);
  }

  private notifyObservers(metric: PerformanceMetric): void {
    this.observers.forEach(observer => {
      try {
        observer(metric);
      } catch (error) {
        console.error('Error in performance metric observer:', error);
      }
    });
  }

  subscribe(observer: (metric: PerformanceMetric) => void): () => void {
    this.observers.add(observer);
    return () => this.observers.delete(observer);
  }

  getMetrics(
    type: string,
    timeRange?: { start: number; end: number }
  ): PerformanceMetric[] {
    const metrics = this.metrics.get(type) || [];
    
    if (!timeRange) return [...metrics];

    return metrics.filter(
      m => m.timestamp >= timeRange.start && m.timestamp <= timeRange.end
    );
  }

  getMetricSummary(type: string): MetricSummary {
    const metrics = this.metrics.get(type) || [];
    if (metrics.length === 0) {
      return {
        min: 0,
        max: 0,
        avg: 0,
        p95: 0,
        current: 0,
        trend: 'stable'
      };
    }

    const values = metrics.map(m => m.value);
    const sorted = [...values].sort((a, b) => a - b);
    const p95Index = Math.floor(sorted.length * 0.95);

    return {
      min: Math.min(...values),
      max: Math.max(...values),
      avg: values.reduce((a, b) => a + b) / values.length,
      p95: sorted[p95Index],
      current: values[values.length - 1],
      trend: this.calculateTrend(values)
    };
  }

  private calculateTrend(values: number[]): 'increasing' | 'decreasing' | 'stable' {
    if (values.length < 2) return 'stable';

    const recentValues = values.slice(-10);
    const firstHalf = recentValues.slice(0, Math.floor(recentValues.length / 2));
    const secondHalf = recentValues.slice(Math.floor(recentValues.length / 2));

    const firstAvg = firstHalf.reduce((a, b) => a + b) / firstHalf.length;
    const secondAvg = secondHalf.reduce((a, b) => a + b) / secondHalf.length;

    const difference = secondAvg - firstAvg;
    const threshold = 0.1 * firstAvg; // 10% change threshold

    if (Math.abs(difference) < threshold) return 'stable';
    return difference > 0 ? 'increasing' : 'decreasing';
  }

  dispose(): void {
    if (this.monitorInterval) {
      clearInterval(this.monitorInterval);
      this.monitorInterval = null;
    }

    this.metrics.clear();
    this.observers.clear();
  }
} 