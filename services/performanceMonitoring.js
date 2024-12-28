"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.performanceMonitoring = exports.PerformanceMonitoring = void 0;
const monitoring_1 = require("./monitoring");
const monitoring_2 = require("../config/monitoring");
class PerformanceMonitoring {
    constructor() {
        this.metrics = {
            requestTimes: [],
            errorCount: 0,
            totalRequests: 0,
            memoryUsage: [],
            cpuUsage: []
        };
    }
    static getInstance() {
        if (!PerformanceMonitoring.instance) {
            PerformanceMonitoring.instance = new PerformanceMonitoring();
        }
        return PerformanceMonitoring.instance;
    }
    trackRequestTime(startTime) {
        const duration = Date.now() - startTime;
        this.metrics.requestTimes.push(duration);
        this.metrics.totalRequests++;
        if (duration > monitoring_2.metricsConfig.performance.slowThreshold) {
            monitoring_1.monitoring.recordMetric('responseTime', duration);
        }
        // Keep only last 1000 requests for memory efficiency
        if (this.metrics.requestTimes.length > 1000) {
            this.metrics.requestTimes.shift();
        }
    }
    trackError() {
        this.metrics.errorCount++;
        const errorRate = this.metrics.errorCount / this.metrics.totalRequests;
        if (errorRate > monitoring_2.metricsConfig.performance.errorThreshold) {
            monitoring_1.monitoring.recordMetric('errorRate', errorRate);
        }
    }
    trackMemoryUsage() {
        const used = process.memoryUsage();
        const heapUsed = used.heapUsed / used.heapTotal;
        this.metrics.memoryUsage.push(heapUsed);
        if (heapUsed > monitoring_2.metricsConfig.performance.memoryThreshold) {
            monitoring_1.monitoring.recordMetric('memoryUsage', heapUsed);
        }
        // Keep only last 100 measurements
        if (this.metrics.memoryUsage.length > 100) {
            this.metrics.memoryUsage.shift();
        }
    }
    trackCPUUsage() {
        const startUsage = process.cpuUsage();
        setTimeout(() => {
            const endUsage = process.cpuUsage(startUsage);
            const totalUsage = (endUsage.user + endUsage.system) / 1000000; // Convert to seconds
            this.metrics.cpuUsage.push(totalUsage);
            if (totalUsage > monitoring_2.metricsConfig.resources.cpuUsageThreshold) {
                monitoring_1.monitoring.recordMetric('cpuUsage', totalUsage);
            }
            // Keep only last 100 measurements
            if (this.metrics.cpuUsage.length > 100) {
                this.metrics.cpuUsage.shift();
            }
        }, 100);
    }
    getPerformanceMetrics() {
        const avgResponseTime = this.metrics.requestTimes.reduce((a, b) => a + b, 0) / this.metrics.requestTimes.length;
        const errorRate = this.metrics.errorCount / this.metrics.totalRequests;
        const avgMemoryUsage = this.metrics.memoryUsage.reduce((a, b) => a + b, 0) / this.metrics.memoryUsage.length;
        const avgCPUUsage = this.metrics.cpuUsage.reduce((a, b) => a + b, 0) / this.metrics.cpuUsage.length;
        return {
            averageResponseTime: avgResponseTime,
            errorRate,
            totalRequests: this.metrics.totalRequests,
            errorCount: this.metrics.errorCount,
            memoryUsage: avgMemoryUsage,
            cpuUsage: avgCPUUsage,
            slowRequests: this.metrics.requestTimes.filter(t => t > monitoring_2.metricsConfig.performance.slowThreshold).length
        };
    }
    resetMetrics() {
        this.metrics = {
            requestTimes: [],
            errorCount: 0,
            totalRequests: 0,
            memoryUsage: [],
            cpuUsage: []
        };
    }
}
exports.PerformanceMonitoring = PerformanceMonitoring;
exports.performanceMonitoring = PerformanceMonitoring.getInstance();
