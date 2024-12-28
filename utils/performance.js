"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.performanceService = exports.performanceMonitor = void 0;
/**
 * Singleton class responsible for monitoring and collecting performance metrics.
 * @class PerformanceMonitor
 */
class PerformanceMonitor {
    constructor() {
        this.apiMetrics = new Map();
        this.renderMetrics = new Map();
        this.memorySnapshots = [];
        this.startMemoryMonitoring();
    }
    /**
     * Gets the singleton instance of PerformanceMonitor.
     * @returns {PerformanceMonitor} The singleton instance
     */
    static getInstance() {
        if (!PerformanceMonitor.instance) {
            PerformanceMonitor.instance = new PerformanceMonitor();
        }
        return PerformanceMonitor.instance;
    }
    /**
     * Measures the duration of an API call and records the metric.
     * @param {string} endpoint - The API endpoint being called
     * @param {number} duration - The duration of the API call in milliseconds
     */
    measureAPICall(endpoint, duration) {
        const metrics = this.apiMetrics.get(endpoint) || [];
        metrics.push(duration);
        this.apiMetrics.set(endpoint, metrics.slice(-100)); // Keep last 100 measurements
    }
    /**
     * Records the render time for a component.
     * @param {string} componentName - The name of the component
     * @param {number} duration - The duration of the render in milliseconds
     */
    measureRender(componentName, duration) {
        const metrics = this.renderMetrics.get(componentName) || [];
        metrics.push(duration);
        this.renderMetrics.set(componentName, metrics.slice(-100));
    }
    // Memory Usage Monitoring
    startMemoryMonitoring() {
        if (performance.memory) {
            setInterval(() => {
                this.memorySnapshots.push(performance.memory.usedJSHeapSize);
                if (this.memorySnapshots.length > 100) {
                    this.memorySnapshots.shift();
                }
            }, 60000); // Every minute
        }
    }
    // Get Performance Metrics
    getMetrics() {
        return {
            apiLatency: this.calculateAverageApiLatency(),
            renderTime: this.calculateAverageRenderTime(),
            memoryUsage: this.getCurrentMemoryUsage()
        };
    }
    calculateAverageApiLatency() {
        let total = 0;
        let count = 0;
        this.apiMetrics.forEach(metrics => {
            metrics.forEach(metric => {
                total += metric;
                count++;
            });
        });
        return count > 0 ? total / count : 0;
    }
    calculateAverageRenderTime() {
        let total = 0;
        let count = 0;
        this.renderMetrics.forEach(metrics => {
            metrics.forEach(metric => {
                total += metric;
                count++;
            });
        });
        return count > 0 ? total / count : 0;
    }
    getCurrentMemoryUsage() {
        return this.memorySnapshots[this.memorySnapshots.length - 1] || 0;
    }
    // Clear old metrics
    reset() {
        this.apiMetrics.clear();
        this.renderMetrics.clear();
        this.memorySnapshots = [];
    }
}
exports.performanceMonitor = PerformanceMonitor.getInstance();
exports.performanceService = {
    trackMetric: (name, value) => {
        // Implementation
    },
    measureRender: (componentName, duration) => {
        // Implementation
    },
    // ... other methods
};
