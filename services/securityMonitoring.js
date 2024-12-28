"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.securityMonitoring = void 0;
const monitoring_1 = require("./monitoring");
class SecurityMonitoringService {
    constructor() {
        this.ALERT_THRESHOLD = 10;
        this.violations = new Map();
        this.startViolationCleanup();
    }
    static getInstance() {
        if (!SecurityMonitoringService.instance) {
            SecurityMonitoringService.instance = new SecurityMonitoringService();
        }
        return SecurityMonitoringService.instance;
    }
    logSecurityEvent(event) {
        monitoring_1.monitoring.logEvent('security_event', {
            ...event,
            environment: process.env.NODE_ENV
        });
        // Track violations for potential attacks
        const key = `${event.type}-${event.severity}`;
        const count = (this.violations.get(key) || 0) + 1;
        this.violations.set(key, count);
        if (count >= this.ALERT_THRESHOLD) {
            this.handlePotentialAttack(event, count);
        }
    }
    handlePotentialAttack(event, violationCount) {
        monitoring_1.monitoring.logAlert('potential_attack', {
            ...event,
            violationCount,
            timestamp: Date.now()
        });
        // Additional security measures could be implemented here
        // For example: IP blocking, account locking, admin notification
    }
    startViolationCleanup() {
        // Clear violation counts every hour
        setInterval(() => {
            this.violations.clear();
        }, 60 * 60 * 1000);
    }
    // Monitor rate limit violations
    trackRateLimitViolation(ip, endpoint) {
        this.logSecurityEvent({
            type: 'rate_limit_violation',
            severity: 'medium',
            details: { ip, endpoint },
            timestamp: Date.now()
        });
    }
    // Monitor suspicious activities
    trackSuspiciousActivity(details) {
        this.logSecurityEvent({
            type: 'suspicious_activity',
            severity: 'high',
            details,
            timestamp: Date.now()
        });
    }
    // Monitor authentication failures
    trackAuthFailure(details) {
        this.logSecurityEvent({
            type: 'auth_failure',
            severity: 'high',
            details,
            timestamp: Date.now()
        });
    }
    // Monitor CSP violations
    trackCSPViolation(report) {
        this.logSecurityEvent({
            type: 'csp_violation',
            severity: 'medium',
            details: report,
            timestamp: Date.now()
        });
    }
}
exports.securityMonitoring = SecurityMonitoringService.getInstance();
