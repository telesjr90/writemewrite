import type { MonitoringOptions } from '../types/monitoring';

export const monitoringConfig: MonitoringOptions = {
    enabled: process.env.NODE_ENV !== 'test',
    logLevel: process.env.NODE_ENV === 'production' ? 'warning' : 'debug',
    maxEvents: 1000,
    metrics: {
        collectInterval: 5000, // 5 seconds
        retentionPeriod: 24 * 60 * 60 * 1000, // 24 hours
        alertThresholds: {
            memoryUsage: 0.8, // 80%
            processingTime: 10000, // 10 seconds
            errorRate: 0.05 // 5%
        }
    },
    exporters: {
        console: true,
        prometheus: false,
        elasticSearch: false
    }
};

export const metricsEndpoint = '/metrics';
export const healthEndpoint = '/health'; 