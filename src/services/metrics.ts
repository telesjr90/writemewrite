import { monitoring } from './monitoring';
import { logging } from './logging';

interface Metric {
  name: string;
  value: number;
  type: 'counter' | 'gauge' | 'histogram';
  labels?: Record<string, string>;
  timestamp: number;
}

interface MetricDefinition {
  name: string;
  help: string;
  type: 'counter' | 'gauge' | 'histogram';
  labelNames?: string[];
}

class MetricsService {
  private static instance: MetricsService;
  private metrics: Map<string, Metric[]> = new Map();
  private definitions: Map<string, MetricDefinition> = new Map();
  private readonly MAX_METRICS_PER_NAME = 1000;

  private constructor() {
    this.initializeDefaultMetrics();
  }

  static getInstance(): MetricsService {
    if (!MetricsService.instance) {
      MetricsService.instance = new MetricsService();
    }
    return MetricsService.instance;
  }

  private initializeDefaultMetrics() {
    // Performance metrics
    this.registerMetric({
      name: 'app_performance_timing',
      help: 'Application performance timing measurements',
      type: 'histogram',
      labelNames: ['type', 'component']
    });

    // Resource metrics
    this.registerMetric({
      name: 'app_memory_usage',
      help: 'Application memory usage',
      type: 'gauge',
      labelNames: ['type']
    });

    // Business metrics
    this.registerMetric({
      name: 'app_user_actions',
      help: 'User action counts',
      type: 'counter',
      labelNames: ['action', 'component']
    });

    // Start collecting default metrics
    this.startDefaultMetricsCollection();
  }

  registerMetric(definition: MetricDefinition): void {
    if (this.definitions.has(definition.name)) {
      logging.warn(`Metric ${definition.name} already registered`);
      return;
    }

    this.definitions.set(definition.name, definition);
    this.metrics.set(definition.name, []);
  }

  recordMetric(name: string, value: number, labels?: Record<string, string>): void {
    const definition = this.definitions.get(name);
    if (!definition) {
      logging.warn(`Attempted to record unregistered metric: ${name}`);
      return;
    }

    const metric: Metric = {
      name,
      value,
      type: definition.type,
      labels,
      timestamp: Date.now()
    };

    const metrics = this.metrics.get(name) || [];
    metrics.unshift(metric);
    if (metrics.length > this.MAX_METRICS_PER_NAME) {
      metrics.pop();
    }
    this.metrics.set(name, metrics);

    // Report to monitoring service
    monitoring.logMetrics(name, {
      value,
      tags: labels
    });
  }

  getMetrics(name?: string): Metric[] {
    if (name) {
      return this.metrics.get(name) || [];
    }
    return Array.from(this.metrics.values()).flat();
  }

  private startDefaultMetricsCollection(): void {
    // Collect performance metrics
    const observer = new PerformanceObserver((list) => {
      list.getEntries().forEach((entry) => {
        this.recordMetric('app_performance_timing', entry.duration, {
          type: entry.entryType,
          component: entry.name
        });
      });
    });

    observer.observe({ entryTypes: ['measure', 'resource'] });

    // Collect memory metrics
    setInterval(() => {
      if (performance.memory) {
        this.recordMetric('app_memory_usage', performance.memory.usedJSHeapSize, {
          type: 'heap'
        });
      }
    }, 30000);
  }
}

export const metrics = MetricsService.getInstance(); 