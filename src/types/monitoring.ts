export enum LogLevel {
  ERROR = 'error',
  WARN = 'warn',
  INFO = 'info',
  DEBUG = 'debug'
}

export type MetricType = 'responseTime' | 'errorRate' | 'memoryUsage' | 'cpuUsage' | 'errorCount';

export interface MetricsConfig {
  performance: {
    sampleRate: number;
    slowThreshold: number;
    errorThreshold: number;
    memoryThreshold: number;
  };
  resources: {
    cpuUsageThreshold: number;
    memoryUsageThreshold: number;
    diskUsageThreshold: number;
    networkLatencyThreshold: number;
  };
  application: {
    requestTimeout: number;
    maxConcurrentRequests: number;
    circuitBreakerThreshold: number;
    retryAttempts: number;
  };
}

export interface Alert {
  id: string;
  severity: 'critical' | 'warning';
  type: MetricType;
  value: number;
  timestamp: Date;
  acknowledged: boolean;
}

export interface MonitoringService {
  logEvent: (eventName: string, data: Record<string, any>) => void;
  logMetrics: (name: string, value: number) => void;
  getMetrics: () => Map<string, number>;
  getAlerts: (acknowledged?: boolean) => Alert[];
  acknowledgeAlert: (alertId: string) => void;
}

export interface MonitoringEvent {
  type: 'error' | 'metric' | 'alert' | 'info';
  data: {
    message?: string;
    name?: string;
    value?: number;
    type?: string;
    severity?: string;
  };
  timestamp: number;
  sessionId: string;
}

export interface ChartDataset {
  label: string;
  data: number[];
  borderColor: string;
}

export interface ChartData {
  labels: string[];
  datasets: ChartDataset[];
} 