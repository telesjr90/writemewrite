"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.logging = exports.LogLevel = void 0;
const monitoring_1 = require("./monitoring");
var LogLevel;
(function (LogLevel) {
    LogLevel["DEBUG"] = "debug";
    LogLevel["INFO"] = "info";
    LogLevel["WARN"] = "warn";
    LogLevel["ERROR"] = "error";
})(LogLevel || (exports.LogLevel = LogLevel = {}));
class LoggingService {
    constructor() {
        this.MAX_LOGS = 1000;
        this.logs = [];
    }
    static getInstance() {
        if (!LoggingService.instance) {
            LoggingService.instance = new LoggingService();
        }
        return LoggingService.instance;
    }
    debug(message, context) {
        this.log(LogLevel.DEBUG, message, context);
    }
    info(message, context) {
        this.log(LogLevel.INFO, message, context);
    }
    warn(message, context) {
        this.log(LogLevel.WARN, message, context);
    }
    error(message, context) {
        this.log(LogLevel.ERROR, message, context);
    }
    log(level, message, context) {
        const entry = {
            level,
            message,
            context,
            timestamp: Date.now(),
            userId: this.getCurrentUserId(),
            sessionId: this.getSessionId()
        };
        this.logs.unshift(entry);
        if (this.logs.length > this.MAX_LOGS) {
            this.logs.pop();
        }
        // Send to monitoring service
        monitoring_1.monitoring.logEvent('application_log', {
            level,
            message,
            ...context
        });
        // Console output in development
        if (process.env.NODE_ENV === 'development') {
            const logMethod = console[level] || console.log;
            logMethod(`[${level.toUpperCase()}] ${message}`, context);
        }
    }
    getLogs(level) {
        return level
            ? this.logs.filter(log => log.level === level)
            : this.logs;
    }
    getCurrentUserId() {
        return localStorage.getItem('userId') || undefined;
    }
    getSessionId() {
        return sessionStorage.getItem('sessionId') || this.generateSessionId();
    }
    generateSessionId() {
        const sessionId = Math.random().toString(36).substring(2);
        sessionStorage.setItem('sessionId', sessionId);
        return sessionId;
    }
}
exports.logging = LoggingService.getInstance();
