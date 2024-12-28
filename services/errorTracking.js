"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.errorTracking = exports.ErrorTracking = void 0;
const monitoring_1 = require("./monitoring");
const performanceMonitoring_1 = require("./performanceMonitoring");
class ErrorTracking {
    constructor() {
        this.errors = [];
        this.MAX_ERRORS = 1000;
        this.setupGlobalHandlers();
    }
    static getInstance() {
        if (!ErrorTracking.instance) {
            ErrorTracking.instance = new ErrorTracking();
        }
        return ErrorTracking.instance;
    }
    setupGlobalHandlers() {
        if (typeof window !== 'undefined') {
            window.onerror = (message, source, lineno, colno, error) => {
                this.trackError(error || new Error(String(message)), {
                    url: source,
                    metadata: { lineno, colno }
                }, false);
            };
            window.onunhandledrejection = (event) => {
                this.trackError(event.reason instanceof Error ? event.reason : new Error(String(event.reason)), { action: 'unhandledRejection' }, false);
            };
        }
        process.on('uncaughtException', (error) => {
            this.trackError(error, { action: 'uncaughtException' }, false);
        });
        process.on('unhandledRejection', (reason) => {
            this.trackError(reason instanceof Error ? reason : new Error(String(reason)), { action: 'unhandledRejection' }, false);
        });
    }
    trackError(error, context = {}, handled = true) {
        const errorReport = {
            id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            error,
            context,
            timestamp: new Date(),
            handled,
            stack: error.stack
        };
        this.errors.push(errorReport);
        performanceMonitoring_1.performanceMonitoring.trackError();
        monitoring_1.monitoring.recordMetric('errorCount', this.errors.length);
        // Keep error list size manageable
        if (this.errors.length > this.MAX_ERRORS) {
            this.errors = this.errors.slice(-this.MAX_ERRORS);
        }
        // Log error to monitoring service
        monitoring_1.monitoring.recordMetric('error', 1);
        console.error('Error tracked:', {
            message: error.message,
            context,
            handled,
            stack: error.stack
        });
    }
    getErrors(options = {}) {
        let filteredErrors = this.errors;
        if (typeof options.handled === 'boolean') {
            filteredErrors = filteredErrors.filter(e => e.handled === options.handled);
        }
        if (options.startDate) {
            filteredErrors = filteredErrors.filter(e => e.timestamp >= options.startDate);
        }
        if (options.endDate) {
            filteredErrors = filteredErrors.filter(e => e.timestamp <= options.endDate);
        }
        if (options.limit) {
            filteredErrors = filteredErrors.slice(-options.limit);
        }
        return filteredErrors;
    }
    getErrorStats() {
        const now = new Date();
        const last24Hours = new Date(now.getTime() - 24 * 60 * 60 * 1000);
        const recent = this.getErrors({ startDate: last24Hours });
        const handled = recent.filter(e => e.handled);
        const unhandled = recent.filter(e => !e.handled);
        return {
            total: this.errors.length,
            last24Hours: {
                total: recent.length,
                handled: handled.length,
                unhandled: unhandled.length,
                errorRate: recent.length / performanceMonitoring_1.performanceMonitoring.getPerformanceMetrics().totalRequests
            }
        };
    }
    clearErrors() {
        this.errors = [];
    }
}
exports.ErrorTracking = ErrorTracking;
exports.errorTracking = ErrorTracking.getInstance();
