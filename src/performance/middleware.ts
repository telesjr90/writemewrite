import { Request, Response, NextFunction } from 'express';
import { performanceMonitor } from './monitor';
import { logger } from '../logging/config';

export const performanceMiddleware = (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    const requestStart = Date.now();
    const url = req.url;

    // Start monitoring
    performanceMonitor.startMeasurement(url);

    // Monitor response time
    res.on('finish', () => {
        const duration = Date.now() - requestStart;
        performanceMonitor.endMeasurement(url);

        // Log slow requests
        if (duration > 1000) { // 1 second threshold
            logger.warn('Slow request detected', {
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

// Memory usage monitoring middleware
export const memoryMonitorMiddleware = (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    const memoryUsage = process.memoryUsage();
    const heapUsed = memoryUsage.heapUsed / 1024 / 1024; // MB

    if (heapUsed > 512) { // 512MB threshold
        logger.warn('High memory usage detected', {
            heapUsed: `${heapUsed.toFixed(2)}MB`,
            url: req.url,
            method: req.method
        });
    }

    next();
};

// CPU usage monitoring middleware
export const cpuMonitorMiddleware = (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    const startUsage = process.cpuUsage();

    res.on('finish', () => {
        const endUsage = process.cpuUsage(startUsage);
        const userCPUSeconds = endUsage.user / 1000000; // Convert to seconds
        const systemCPUSeconds = endUsage.system / 1000000;

        if (userCPUSeconds + systemCPUSeconds > 1) { // 1 second threshold
            logger.warn('High CPU usage detected', {
                url: req.url,
                method: req.method,
                userCPU: `${userCPUSeconds.toFixed(2)}s`,
                systemCPU: `${systemCPUSeconds.toFixed(2)}s`
            });
        }
    });

    next();
}; 