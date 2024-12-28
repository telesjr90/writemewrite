"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.defaultSecurityHeaders = exports.SecurityHeaders = void 0;
const monitoring_1 = require("../../services/monitoring");
class SecurityHeaders {
    constructor(config = {}) {
        this.middleware = (req, res, next) => {
            try {
                if (this.shouldSkip(req.path)) {
                    return next();
                }
                this.setSecurityHeaders(res);
                monitoring_1.monitoring.logMetrics('security_headers.applied', 1);
                next();
            }
            catch (error) {
                monitoring_1.monitoring.logMetrics('security_headers.error', 1);
                monitoring_1.monitoring.logEvent('security_headers.error', {
                    error: error instanceof Error ? error.message : 'Unknown error',
                    path: req.path
                });
                next(error);
            }
        };
        this.config = {
            contentSecurityPolicy: "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval'; style-src 'self' 'unsafe-inline';",
            xFrameOptions: 'DENY',
            xContentTypeOptions: 'nosniff',
            referrerPolicy: 'strict-origin-when-cross-origin',
            strictTransportSecurity: 'max-age=31536000; includeSubDomains',
            xXssProtection: '1; mode=block',
            xPermittedCrossDomainPolicies: 'none',
            excludePaths: ['/health', '/metrics'],
            ...config
        };
    }
    shouldSkip(path) {
        return this.config.excludePaths.some(excludePath => path.startsWith(excludePath) || path.match(excludePath));
    }
    setSecurityHeaders(res) {
        // Content Security Policy
        if (this.config.contentSecurityPolicy) {
            res.setHeader('Content-Security-Policy', this.config.contentSecurityPolicy);
        }
        // X-Frame-Options
        if (this.config.xFrameOptions) {
            res.setHeader('X-Frame-Options', this.config.xFrameOptions);
        }
        // X-Content-Type-Options
        if (this.config.xContentTypeOptions) {
            res.setHeader('X-Content-Type-Options', this.config.xContentTypeOptions);
        }
        // Referrer-Policy
        if (this.config.referrerPolicy) {
            res.setHeader('Referrer-Policy', this.config.referrerPolicy);
        }
        // Strict-Transport-Security
        if (this.config.strictTransportSecurity && process.env.NODE_ENV === 'production') {
            res.setHeader('Strict-Transport-Security', this.config.strictTransportSecurity);
        }
        // X-XSS-Protection
        if (this.config.xXssProtection) {
            res.setHeader('X-XSS-Protection', this.config.xXssProtection);
        }
        // X-Permitted-Cross-Domain-Policies
        if (this.config.xPermittedCrossDomainPolicies) {
            res.setHeader('X-Permitted-Cross-Domain-Policies', this.config.xPermittedCrossDomainPolicies);
        }
        // Remove X-Powered-By header
        res.removeHeader('X-Powered-By');
    }
}
exports.SecurityHeaders = SecurityHeaders;
// Default instance with common settings
exports.defaultSecurityHeaders = new SecurityHeaders({
    contentSecurityPolicy: process.env.NODE_ENV === 'production'
        ? "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline';"
        : "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval'; style-src 'self' 'unsafe-inline';",
    excludePaths: ['/health', '/metrics', '/favicon.ico']
});
