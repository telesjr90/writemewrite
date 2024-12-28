import { monitoring } from './monitoring';

interface SecurityEvent {
  type: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  details: Record<string, any>;
  timestamp: number;
}

class SecurityMonitoringService {
  private static instance: SecurityMonitoringService;
  private readonly ALERT_THRESHOLD = 10;
  private violations: Map<string, number> = new Map();

  private constructor() {
    this.startViolationCleanup();
  }

  static getInstance(): SecurityMonitoringService {
    if (!SecurityMonitoringService.instance) {
      SecurityMonitoringService.instance = new SecurityMonitoringService();
    }
    return SecurityMonitoringService.instance;
  }

  logSecurityEvent(event: SecurityEvent): void {
    monitoring.logEvent('security_event', {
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

  private handlePotentialAttack(event: SecurityEvent, violationCount: number): void {
    monitoring.logAlert('potential_attack', {
      ...event,
      violationCount,
      timestamp: Date.now()
    });

    // Additional security measures could be implemented here
    // For example: IP blocking, account locking, admin notification
  }

  private startViolationCleanup(): void {
    // Clear violation counts every hour
    setInterval(() => {
      this.violations.clear();
    }, 60 * 60 * 1000);
  }

  // Monitor rate limit violations
  trackRateLimitViolation(ip: string, endpoint: string): void {
    this.logSecurityEvent({
      type: 'rate_limit_violation',
      severity: 'medium',
      details: { ip, endpoint },
      timestamp: Date.now()
    });
  }

  // Monitor suspicious activities
  trackSuspiciousActivity(details: Record<string, any>): void {
    this.logSecurityEvent({
      type: 'suspicious_activity',
      severity: 'high',
      details,
      timestamp: Date.now()
    });
  }

  // Monitor authentication failures
  trackAuthFailure(details: Record<string, any>): void {
    this.logSecurityEvent({
      type: 'auth_failure',
      severity: 'high',
      details,
      timestamp: Date.now()
    });
  }

  // Monitor CSP violations
  trackCSPViolation(report: Record<string, any>): void {
    this.logSecurityEvent({
      type: 'csp_violation',
      severity: 'medium',
      details: report,
      timestamp: Date.now()
    });
  }
}

export const securityMonitoring = SecurityMonitoringService.getInstance(); 