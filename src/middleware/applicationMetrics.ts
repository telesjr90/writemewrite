import { Gauge, Counter, Histogram } from 'prom-client';

// Analysis metrics
export const analysisRequestsTotal = new Counter({
  name: 'analysis_requests_total',
  help: 'Total number of analysis requests',
  labelNames: ['type', 'status']
});

export const analysisProcessingTime = new Histogram({
  name: 'analysis_processing_seconds',
  help: 'Time spent processing analysis requests',
  labelNames: ['type'],
  buckets: [0.1, 0.5, 1, 2, 5, 10, 30]
});

// Cache metrics
export const cacheHitRatio = new Gauge({
  name: 'cache_hit_ratio',
  help: 'Cache hit ratio',
  labelNames: ['cache_type']
});

export const cacheSize = new Gauge({
  name: 'cache_size_bytes',
  help: 'Cache size in bytes',
  labelNames: ['cache_type']
});

// API metrics
export const apiLatency = new Histogram({
  name: 'api_latency_seconds',
  help: 'API endpoint latency',
  labelNames: ['endpoint', 'method'],
  buckets: [0.1, 0.3, 0.5, 0.7, 1, 2, 5]
});

export const apiErrorRate = new Counter({
  name: 'api_errors_total',
  help: 'Total number of API errors',
  labelNames: ['endpoint', 'error_type']
}); 