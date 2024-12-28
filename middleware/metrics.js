"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.trackMetrics = exports.metricsMiddleware = exports.processMemoryGauge = exports.httpRequestDurationSeconds = exports.httpRequestsTotal = void 0;
const prom_client_1 = require("prom-client");
// Request counter
exports.httpRequestsTotal = new prom_client_1.Counter({
    name: 'http_requests_total',
    help: 'Total number of HTTP requests',
    labelNames: ['method', 'path', 'status']
});
// Request duration histogram
exports.httpRequestDurationSeconds = new prom_client_1.Histogram({
    name: 'http_request_duration_seconds',
    help: 'HTTP request duration in seconds',
    labelNames: ['method', 'path', 'status'],
    buckets: [0.1, 0.3, 0.5, 0.7, 1, 3, 5, 7, 10]
});
// Memory gauge
exports.processMemoryGauge = new prom_client_1.Gauge({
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
const metricsMiddleware = async (_req, res) => {
    try {
        res.set('Content-Type', prom_client_1.register.contentType);
        res.end(await prom_client_1.register.metrics());
    }
    catch (error) {
        res.status(500).end(error);
    }
};
exports.metricsMiddleware = metricsMiddleware;
// Request tracking middleware
const trackMetrics = (req, res, next) => {
    const start = process.hrtime();
    res.on('finish', () => {
        const duration = process.hrtime(start);
        const durationSeconds = duration[0] + duration[1] / 1e9;
        exports.httpRequestsTotal.inc({
            method: req.method,
            path: req.path,
            status: res.statusCode
        });
        exports.httpRequestDurationSeconds.observe({
            method: req.method,
            path: req.path,
            status: res.statusCode
        }, durationSeconds);
    });
    next();
};
exports.trackMetrics = trackMetrics;
