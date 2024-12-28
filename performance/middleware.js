"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.cpuMonitorMiddleware = exports.memoryMonitorMiddleware = exports.performanceMiddleware = void 0;
const monitor_1 = require("./monitor");
const config_1 = require("../logging/config");
const performanceMiddleware = (req, res, next) => {
    const requestStart = Date.now();
    const url = req.url;
    // Start monitoring
    monitor_1.performanceMonitor.startMeasurement(url);
    // Monitor response time
    res.on('finish', () => {
        const duration = Date.now() - requestStart;
        monitor_1.performanceMonitor.endMeasurement(url);
        // Log slow requests
        if (duration > 1000) { // 1 second threshold
            config_1.logger.warn('Slow request detected', {
                url,
                duration,
                method: req.method,
                query: req.query
            });
        }
    });
    // Add timing header
    res.on('header', () => {
        const responseTime = Date.now() - requestStart;
        res.setHeader('X-Response-Time', `${responseTime}ms`);
    });
    next();
};
exports.performanceMiddleware = performanceMiddleware;
// Memory usage monitoring middleware
const memoryMonitorMiddleware = (req, res, next) => {
    const memoryUsage = process.memoryUsage();
    const heapUsed = memoryUsage.heapUsed / 1024 / 1024; // MB
    if (heapUsed > 512) { // 512MB threshold
        config_1.logger.warn('High memory usage detected', {
            heapUsed: `${heapUsed.toFixed(2)}MB`,
            url: req.url,
            method: req.method
        });
    }
    next();
};
exports.memoryMonitorMiddleware = memoryMonitorMiddleware;
// CPU usage monitoring middleware
const cpuMonitorMiddleware = (req, res, next) => {
    const startUsage = process.cpuUsage();
    res.on('finish', () => {
        const endUsage = process.cpuUsage(startUsage);
        const userCPUSeconds = endUsage.user / 1000000; // Convert to seconds
        const systemCPUSeconds = endUsage.system / 1000000;
        if (userCPUSeconds + systemCPUSeconds > 1) { // 1 second threshold
            config_1.logger.warn('High CPU usage detected', {
                url: req.url,
                method: req.method,
                userCPU: `${userCPUSeconds.toFixed(2)}s`,
                systemCPU: `${systemCPUSeconds.toFixed(2)}s`
            });
        }
    });
    next();
};
exports.cpuMonitorMiddleware = cpuMonitorMiddleware;
