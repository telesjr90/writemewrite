export interface MonitoringService {
  logMetrics(name: string, value: number): void;
  logEvent(name: string, data: Record<string, unknown>): void;
  getMetrics(): Record<string, number>;
}

class DefaultMonitoringService implements MonitoringService {
  private metrics: Record<string, number> = {};
  private events: Array<{ name: string; data: Record<string, unknown>; timestamp: string }> = [];

  logMetrics(name: string, value: number): void {
    this.metrics[name] = (this.metrics[name] || 0) + value;
  }

  logEvent(name: string, data: Record<string, unknown>): void {
    this.events.push({
      name,
      data,
      timestamp: new Date().toISOString()
    });
  }

  getMetrics(): Record<string, number> {
    return { ...this.metrics };
  }
}

export const monitoring = new DefaultMonitoringService(); 