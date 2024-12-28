"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.securityHeaders = exports.rateLimit = exports.csrfProtection = void 0;
exports.validateInput = validateInput;
exports.requirePermission = requirePermission;
const security_1 = require("../services/security");
const monitoring_1 = require("../services/monitoring");
// CSRF Protection Middleware
const csrfProtection = (req, res, next) => {
    const token = req.headers['x-csrf-token'];
    if (!token || !security_1.security.validateCsrfToken(token)) {
        monitoring_1.monitoring.logEvent('security_csrf_rejected', {
            path: req.path,
            method: req.method
        });
        return res.status(403).json({ error: 'Invalid CSRF token' });
    }
    next();
};
exports.csrfProtection = csrfProtection;
// Rate Limiting Middleware
const rateLimit = (req, res, next) => {
    const userId = req.user?.id || req.ip;
    if (!security_1.security.checkRateLimit(userId)) {
        monitoring_1.monitoring.logEvent('security_rate_limit_rejected', {
            userId,
            path: req.path
        });
        return res.status(429).json({ error: 'Too many requests' });
    }
    next();
};
exports.rateLimit = rateLimit;
// Security Headers Middleware
const securityHeaders = (_req, res, next) => {
    const headers = security_1.security.getSecurityHeaders();
    Object.entries(headers).forEach(([key, value]) => {
        res.setHeader(key, value);
    });
    next();
};
exports.securityHeaders = securityHeaders;
// Input Validation Middleware
function validateInput(schema) {
    return (req, res, next) => {
        if (!security_1.security.validateInput(req.body, schema)) {
            monitoring_1.monitoring.logEvent('security_validation_rejected', {
                path: req.path,
                body: req.body
            });
            return res.status(400).json({ error: 'Invalid input' });
        }
        next();
    };
}
// Authorization Middleware
function requirePermission(permission) {
    return (req, res, next) => {
        const userId = req.user?.id;
        if (!userId || !security_1.security.checkPermission(userId, permission)) {
            monitoring_1.monitoring.logEvent('security_authorization_rejected', {
                userId,
                permission,
                path: req.path
            });
            return res.status(403).json({ error: 'Unauthorized' });
        }
        next();
    };
}
