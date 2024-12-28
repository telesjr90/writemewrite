"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.defaultAuditLogger = exports.AuditLogger = void 0;
const monitoring_1 = require("../../services/monitoring");
class AuditLogger {
    constructor(config = {}) {
        this.middleware = (req, res, next) => {
            if (this.shouldSkip(req.path)) {
                return next();
            }
            const startTime = Date.now();
            const originalJson = res.json;
            let responseBody;
            // Capture response body if configured
            res.json = function (body) {
                responseBody = body;
                return originalJson.call(this, body);
            };
            // Log after response is sent
            res.on('finish', () => {
                const logEntry = this.createLogEntry({
                    req,
                    res,
                    responseTime: Date.now() - startTime,
                    responseBody
                });
                this.logAudit(logEntry);
            });
            next();
        };
        this.config = {
            excludePaths: ['/health', '/metrics'],
            maskFields: ['password', 'token', 'secret', 'apiKey'],
            logRequestBody: true,
            logResponseBody: false,
            maxBodyLength: 1024,
            ...config
        };
    }
    shouldSkip(path) {
        return this.config.excludePaths.some(excludePath => path.startsWith(excludePath) || path.match(excludePath));
    }
    createLogEntry({ req, res, responseTime, responseBody }) {
        const entry = {
            timestamp: new Date().toISOString(),
            userId: req.user?.id,
            clientIp: req.ip || req.connection.remoteAddress || 'unknown',
            method: req.method,
            path: req.path,
            statusCode: res.statusCode,
            responseTime,
            userAgent: req.get('user-agent'),
            referrer: req.get('referrer')
        };
        if (this.config.logRequestBody && req.body) {
            entry.requestBody = this.sanitizeAndTruncate(req.body);
        }
        if (this.config.logResponseBody && responseBody) {
            entry.responseBody = this.sanitizeAndTruncate(responseBody);
        }
        if (res.locals.error) {
            entry.error = res.locals.error.message || String(res.locals.error);
        }
        return entry;
    }
    sanitizeAndTruncate(data) {
        const sanitized = this.maskSensitiveFields(JSON.parse(JSON.stringify(data)));
        const stringified = JSON.stringify(sanitized);
        if (stringified.length > this.config.maxBodyLength) {
            return stringified.substring(0, this.config.maxBodyLength) + '...';
        }
        return sanitized;
    }
    maskSensitiveFields(obj) {
        if (!obj || typeof obj !== 'object') {
            return obj;
        }
        const masked = Array.isArray(obj) ? [...obj] : { ...obj };
        for (const [key, value] of Object.entries(masked)) {
            if (this.config.maskFields.includes(key.toLowerCase())) {
                masked[key] = '***MASKED***';
            }
            else if (typeof value === 'object') {
                masked[key] = this.maskSensitiveFields(value);
            }
        }
        return masked;
    }
    logAudit(entry) {
        monitoring_1.monitoring.logEvent('audit.request', entry);
        // Log additional metrics
        monitoring_1.monitoring.logMetrics(`audit.status_code.${entry.statusCode}`, 1);
        monitoring_1.monitoring.logMetrics('audit.response_time', entry.responseTime);
        if (entry.error) {
            monitoring_1.monitoring.logMetrics('audit.errors', 1);
        }
    }
}
exports.AuditLogger = AuditLogger;
// Default instance with common settings
exports.defaultAuditLogger = new AuditLogger({
    excludePaths: ['/health', '/metrics', '/favicon.ico'],
    maskFields: ['password', 'token', 'secret', 'apiKey', 'authorization'],
    logRequestBody: true,
    logResponseBody: false,
    maxBodyLength: 1024
});
