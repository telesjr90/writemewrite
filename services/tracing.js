"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.tracing = void 0;
const monitoring_1 = require("./monitoring");
const logging_1 = require("./logging");
class TracingService {
    constructor() {
        this.activeSpans = new Map();
        this.completedSpans = [];
        this.MAX_SPANS = 1000;
    }
    static getInstance() {
        if (!TracingService.instance) {
            TracingService.instance = new TracingService();
        }
        return TracingService.instance;
    }
    startSpan(name, parentId) {
        const id = this.generateSpanId();
        const span = {
            id,
            parentId,
            name,
            startTime: performance.now(),
            attributes: {},
            events: [],
            status: 'active'
        };
        this.activeSpans.set(id, span);
        logging_1.logging.debug(`Started span: ${name}`, { spanId: id, parentId });
        return id;
    }
    endSpan(spanId, error) {
        const span = this.activeSpans.get(spanId);
        if (!span) {
            logging_1.logging.warn(`Attempted to end non-existent span: ${spanId}`);
            return;
        }
        span.endTime = performance.now();
        span.status = error ? 'error' : 'completed';
        if (error) {
            span.attributes.error = error.message;
            span.attributes.stackTrace = error.stack;
        }
        this.activeSpans.delete(spanId);
        this.completedSpans.unshift(span);
        if (this.completedSpans.length > this.MAX_SPANS) {
            this.completedSpans.pop();
        }
        // Report span metrics
        monitoring_1.monitoring.logMetrics('span_duration', {
            value: span.endTime - span.startTime,
            tags: {
                name: span.name,
                status: span.status
            }
        });
        logging_1.logging.debug(`Ended span: ${span.name}`, {
            spanId,
            duration: span.endTime - span.startTime,
            status: span.status
        });
    }
    addSpanEvent(spanId, name, attributes) {
        const span = this.activeSpans.get(spanId);
        if (!span) {
            logging_1.logging.warn(`Attempted to add event to non-existent span: ${spanId}`);
            return;
        }
        const event = {
            name,
            timestamp: performance.now(),
            attributes
        };
        span.events.push(event);
    }
    setSpanAttribute(spanId, key, value) {
        const span = this.activeSpans.get(spanId);
        if (!span) {
            logging_1.logging.warn(`Attempted to set attribute on non-existent span: ${spanId}`);
            return;
        }
        span.attributes[key] = value;
    }
    getActiveSpans() {
        return Array.from(this.activeSpans.values());
    }
    getCompletedSpans() {
        return this.completedSpans;
    }
    generateSpanId() {
        return Math.random().toString(36).substring(2);
    }
}
exports.tracing = TracingService.getInstance();
