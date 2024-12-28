import { BaseError } from './types';
import { logger } from '../logging/config';

interface ErrorMetrics {
    count: number;
    lastOccurrence: Date;
    occurrences: Array<{
        timestamp: Date;
        error: BaseError | Error;
    }>;
}

class ErrorMonitor {
    private metrics: Map<string, ErrorMetrics> = new Map();
    private readonly maxStoredErrors = 100;

    trackError(error: BaseError | Error): void {
        const errorCode = error instanceof BaseError ? error.code : error.name;
        
        const currentMetrics = this.metrics.get(errorCode) || {
            count: 0,
            lastOccurrence: new Date(),
            occurrences: []
        };

        currentMetrics.count++;
        currentMetrics.lastOccurrence = new Date();
        
        // Store error occurrence
        currentMetrics.occurrences.push({
            timestamp: new Date(),
            error
        });

        // Maintain maximum stored errors
        if (currentMetrics.occurrences.length > this.maxStoredErrors) {
            currentMetrics.occurrences.shift();
        }

        this.metrics.set(errorCode, currentMetrics);

        // Check for error patterns
        this.analyzeErrorPattern(errorCode, currentMetrics);
    }

    private analyzeErrorPattern(errorCode: string, metrics: ErrorMetrics): void {
        const recentErrors = metrics.occurrences.filter(
            occurrence => 
                Date.now() - occurrence.timestamp.getTime() < 5 * 60 * 1000 // Last 5 minutes
        );

        if (recentErrors.length >= 10) {
            logger.warn('High error rate detected', {
                errorCode,
                count: recentErrors.length,
                timeWindow: '5 minutes'
            });
        }

        // Check for repeated errors from same source
        const errorSources = new Map<string, number>();
        recentErrors.forEach(occurrence => {
            if (occurrence.error instanceof BaseError) {
                const source = occurrence.error.details?.source || 'unknown';
                errorSources.set(source, (errorSources.get(source) || 0) + 1);
            }
        });

        errorSources.forEach((count, source) => {
            if (count >= 5) {
                logger.warn('Repeated errors from same source', {
                    errorCode,
                    source,
                    count
                });
            }
        });
    }

    getMetrics(): Map<string, ErrorMetrics> {
        return new Map(this.metrics);
    }

    clearMetrics(): void {
        this.metrics.clear();
    }
}

export const errorMonitor = new ErrorMonitor(); 