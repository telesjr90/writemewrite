"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.security = void 0;
const monitoring_1 = require("./monitoring");
class SecurityService {
    constructor() {
        this.requestCounts = new Map();
        this.csrfTokens = new Set();
        this.config = {
            csrfEnabled: true,
            rateLimitEnabled: true,
            maxRequestsPerMinute: 100,
            securityHeaders: true
        };
        this.cleanupRequestCounts();
    }
    static getInstance() {
        if (!SecurityService.instance) {
            SecurityService.instance = new SecurityService();
        }
        return SecurityService.instance;
    }
    // Input Validation
    validateInput(input, schema) {
        try {
            schema.parse(input);
            return true;
        }
        catch (error) {
            monitoring_1.monitoring.logEvent('security_validation_failed', {
                error: error.message,
                input: JSON.stringify(input)
            });
            return false;
        }
    }
    // CSRF Protection
    generateCsrfToken() {
        const token = crypto.randomUUID();
        this.csrfTokens.add(token);
        return token;
    }
    validateCsrfToken(token) {
        if (!this.config.csrfEnabled)
            return true;
        const isValid = this.csrfTokens.has(token);
        if (!isValid) {
            monitoring_1.monitoring.logEvent('security_csrf_invalid', { token });
        }
        return isValid;
    }
    // Rate Limiting
    checkRateLimit(userId) {
        if (!this.config.rateLimitEnabled)
            return true;
        const now = Date.now();
        const userRequests = this.requestCounts.get(userId);
        if (!userRequests) {
            this.requestCounts.set(userId, { count: 1, timestamp: now });
            return true;
        }
        if (now - userRequests.timestamp > 60000) {
            // Reset if more than a minute has passed
            this.requestCounts.set(userId, { count: 1, timestamp: now });
            return true;
        }
        if (userRequests.count >= this.config.maxRequestsPerMinute) {
            monitoring_1.monitoring.logEvent('security_rate_limit_exceeded', { userId });
            return false;
        }
        userRequests.count++;
        return true;
    }
    // Security Headers
    getSecurityHeaders() {
        if (!this.config.securityHeaders)
            return {};
        return {
            'Content-Security-Policy': "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline';",
            'X-Content-Type-Options': 'nosniff',
            'X-Frame-Options': 'DENY',
            'X-XSS-Protection': '1; mode=block',
            'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
            'Referrer-Policy': 'strict-origin-when-cross-origin'
        };
    }
    // Authorization
    checkPermission(userId, permission) {
        // TODO: Implement permission checking logic
        return true;
    }
    // Configuration
    updateConfig(newConfig) {
        this.config = { ...this.config, ...newConfig };
    }
    cleanupRequestCounts() {
        setInterval(() => {
            const now = Date.now();
            for (const [userId, data] of this.requestCounts.entries()) {
                if (now - data.timestamp > 60000) {
                    this.requestCounts.delete(userId);
                }
            }
        }, 60000); // Clean up every minute
    }
}
exports.security = SecurityService.getInstance();
