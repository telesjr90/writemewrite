"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.monitoring = void 0;
class DefaultMonitoringService {
    constructor() {
        this.metrics = {};
        this.events = [];
    }
    logMetrics(name, value) {
        this.metrics[name] = (this.metrics[name] || 0) + value;
    }
    logEvent(name, data) {
        this.events.push({
            name,
            data,
            timestamp: new Date().toISOString()
        });
    }
    getMetrics() {
        return { ...this.metrics };
    }
}
exports.monitoring = new DefaultMonitoringService();
