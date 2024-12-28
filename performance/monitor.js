"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.performanceMonitor = void 0;
const config_1 = require("../logging/config");
class PerformanceMonitor {
    constructor() {
        this.metrics = [];
        this.maxStoredMetrics = 1000;
    }
    startMeasurement(name) {
        performance.mark(`${name}-start`);
    }
    endMeasurement(name) {
        try {
            performance.mark(`${name}-end`);
            performance.measure(name, `${name}-start`, `${name}-end`);
            const entries = performance.getEntriesByName(name, 'measure');
            const lastEntry = entries[entries.length - 1];
            this.recordMetrics({
                timestamp: Date.now(),
                duration: lastEntry.duration
            });
        }
        catch (error) {
            config_1.logger.warn('Performance measurement failed', { error });
        }
    }
    recordMetrics(metrics) {
        this.metrics.push(metrics);
        if (this.metrics.length > this.maxStoredMetrics) {
            this.metrics.shift();
        }
    }
    getMetrics() {
        return [...this.metrics];
    }
    clearMetrics() {
        this.metrics = [];
    }
}
exports.performanceMonitor = new PerformanceMonitor();
