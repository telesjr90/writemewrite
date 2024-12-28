import { Request, Response } from 'express';
import { register, Counter, Histogram, Gauge } from 'prom-client';

// Request counter
export const httpRequestsTotal = new Counter({
  name: 'http_requests_total',
  help: 'Total number of HTTP requests',
  labelNames: ['method', 'path', 'status']
});

// Request duration histogram
export const httpRequestDurationSeconds = new Histogram({
  name: 'http_request_duration_seconds',
  help: 'HTTP request duration in seconds',
  labelNames: ['method', 'path', 'status'],
  buckets: [0.1, 0.3, 0.5, 0.7, 1, 3, 5, 7, 10]
});

// Memory gauge
export const processMemoryGauge = new Gauge({
  name: 'process_memory_bytes',
  help: 'Process memory usage',
  collect() {
    const { heapUsed, heapTotal, rss } = process.memoryUsage();
    this.set({ type: 'heapUsed' }, heapUsed);
    this.set({ type: 'heapTotal' }, heapTotal);
    this.set({ type: 'rss' }, rss);
  }
});

// Metrics endpoint
export const metricsMiddleware = async (_req: Request, res: Response) => {
  try {
    res.set('Content-Type', register.contentType);
    res.end(await register.metrics());
  } catch (error) {
    res.status(500).end(error);
  }
};

// Request tracking middleware
export const trackMetrics = (req: Request, res: Response, next: Function) => {
  const start = process.hrtime();

  res.on('finish', () => {
    const duration = process.hrtime(start);
    const durationSeconds = duration[0] + duration[1] / 1e9;

    httpRequestsTotal.inc({
      method: req.method,
      path: req.path,
      status: res.statusCode
    });

    httpRequestDurationSeconds.observe(
      {
        method: req.method,
        path: req.path,
        status: res.statusCode
      },
      durationSeconds
    );
  });

  next();
}; 