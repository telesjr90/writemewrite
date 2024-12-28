"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.apiErrorRate = exports.apiLatency = exports.cacheSize = exports.cacheHitRatio = exports.analysisProcessingTime = exports.analysisRequestsTotal = void 0;
const prom_client_1 = require("prom-client");
// Analysis metrics
exports.analysisRequestsTotal = new prom_client_1.Counter({
    name: 'analysis_requests_total',
    help: 'Total number of analysis requests',
    labelNames: ['type', 'status']
});
exports.analysisProcessingTime = new prom_client_1.Histogram({
    name: 'analysis_processing_seconds',
    help: 'Time spent processing analysis requests',
    labelNames: ['type'],
    buckets: [0.1, 0.5, 1, 2, 5, 10, 30]
});
// Cache metrics
exports.cacheHitRatio = new prom_client_1.Gauge({
    name: 'cache_hit_ratio',
    help: 'Cache hit ratio',
    labelNames: ['cache_type']
});
exports.cacheSize = new prom_client_1.Gauge({
    name: 'cache_size_bytes',
    help: 'Cache size in bytes',
    labelNames: ['cache_type']
});
// API metrics
exports.apiLatency = new prom_client_1.Histogram({
    name: 'api_latency_seconds',
    help: 'API endpoint latency',
    labelNames: ['endpoint', 'method'],
    buckets: [0.1, 0.3, 0.5, 0.7, 1, 2, 5]
});
exports.apiErrorRate = new prom_client_1.Counter({
    name: 'api_errors_total',
    help: 'Total number of API errors',
    labelNames: ['endpoint', 'error_type']
});
