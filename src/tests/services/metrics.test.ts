import { metrics } from '../../services/metrics';
import { monitoring } from '../../services/monitoring';
import { logging } from '../../services/logging';
import { vi } from 'vitest';

vi.mock('../../services/monitoring');
vi.mock('../../services/logging');

describe('MetricsService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    metrics.getMetrics().forEach(metric => {
      metrics.recordMetric(metric.name, 0);
    });
  });

  it('registers metrics correctly', () => {
    const definition = {
      name: 'test_metric',
      help: 'Test metric help text',
      type: 'counter' as const,
      labelNames: ['label1', 'label2']
    };

    metrics.registerMetric(definition);
    const registeredMetrics = metrics.getMetrics('test_metric');
    expect(registeredMetrics).toHaveLength(0);
  });

  it('records metrics with labels', () => {
    const metricName = 'app_user_actions';
    const value = 1;
    const labels = {
      action: 'click',
      component: 'button'
    };

    metrics.recordMetric(metricName, value, labels);
    const recorded = metrics.getMetrics(metricName);
    
    expect(recorded[0]).toEqual({
      name: metricName,
      value,
      type: 'counter',
      labels,
      timestamp: expect.any(Number)
    });
  });

  it('maintains metric history within limits', () => {
    const metricName = 'test_metric';
    metrics.registerMetric({
      name: metricName,
      help: 'Test metric',
      type: 'counter'
    });

    // Record more metrics than the limit
    for (let i = 0; i < 1100; i++) {
      metrics.recordMetric(metricName, i);
    }

    const recorded = metrics.getMetrics(metricName);
    expect(recorded.length).toBeLessThanOrEqual(1000);
    expect(recorded[0].value).toBe(1099); // Latest value should be at the start
  });

  it('logs warning for unregistered metrics', () => {
    metrics.recordMetric('unregistered_metric', 1);
    expect(logging.warn).toHaveBeenCalledWith(expect.stringContaining('unregistered_metric'));
  });

  it('reports metrics to monitoring service', () => {
    const metricName = 'app_performance_timing';
    const value = 100;
    const labels = { type: 'render' };

    metrics.recordMetric(metricName, value, labels);

    expect(monitoring.logMetrics).toHaveBeenCalledWith(metricName, {
      value,
      tags: labels
    });
  });
}); 