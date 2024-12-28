"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.metrics = void 0;
const monitoring_1 = require("./monitoring");
const logging_1 = require("./logging");
class MetricsService {
    constructor() {
        this.metrics = new Map();
        this.definitions = new Map();
        this.MAX_METRICS_PER_NAME = 1000;
        this.initializeDefaultMetrics();
    }
    static getInstance() {
        if (!MetricsService.instance) {
            MetricsService.instance = new MetricsService();
        }
        return MetricsService.instance;
    }
    initializeDefaultMetrics() {
        // Performance metrics
        this.registerMetric({
            name: 'app_performance_timing',
            help: 'Application performance timing measurements',
            type: 'histogram',
            labelNames: ['type', 'component']
        });
        // Resource metrics
        this.registerMetric({
            name: 'app_memory_usage',
            help: 'Application memory usage',
            type: 'gauge',
            labelNames: ['type']
        });
        // Business metrics
        this.registerMetric({
            name: 'app_user_actions',
            help: 'User action counts',
            type: 'counter',
            labelNames: ['action', 'component']
        });
        // Start collecting default metrics
        this.startDefaultMetricsCollection();
    }
    registerMetric(definition) {
        if (this.definitions.has(definition.name)) {
            logging_1.logging.warn(`Metric ${definition.name} already registered`);
            return;
        }
        this.definitions.set(definition.name, definition);
        this.metrics.set(definition.name, []);
    }
    recordMetric(name, value, labels) {
        const definition = this.definitions.get(name);
        if (!definition) {
            logging_1.logging.warn(`Attempted to record unregistered metric: ${name}`);
            return;
        }
        const metric = {
            name,
            value,
            type: definition.type,
            labels,
            timestamp: Date.now()
        };
        const metrics = this.metrics.get(name) || [];
        metrics.unshift(metric);
        if (metrics.length > this.MAX_METRICS_PER_NAME) {
            metrics.pop();
        }
        this.metrics.set(name, metrics);
        // Report to monitoring service
        monitoring_1.monitoring.logMetrics(name, {
            value,
            tags: labels
        });
    }
    getMetrics(name) {
        if (name) {
            return this.metrics.get(name) || [];
        }
        return Array.from(this.metrics.values()).flat();
    }
    startDefaultMetricsCollection() {
        // Collect performance metrics
        const observer = new PerformanceObserver((list) => {
            list.getEntries().forEach((entry) => {
                this.recordMetric('app_performance_timing', entry.duration, {
                    type: entry.entryType,
                    component: entry.name
                });
            });
        });
        observer.observe({ entryTypes: ['measure', 'resource'] });
        // Collect memory metrics
        setInterval(() => {
            if (performance.memory) {
                this.recordMetric('app_memory_usage', performance.memory.usedJSHeapSize, {
                    type: 'heap'
                });
            }
        }, 30000);
    }
}
exports.metrics = MetricsService.getInstance();
