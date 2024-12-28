import { Request, Response, NextFunction } from 'express';
import { monitoring } from '../../services/monitoring';

interface AuditLogEntry {
  timestamp: string;
  userId?: string;
  clientIp: string;
  method: string;
  path: string;
  statusCode: number;
  responseTime: number;
  userAgent?: string;
  referrer?: string;
  requestBody?: unknown;
  responseBody?: unknown;
  error?: string;
}

interface AuditLoggerConfig {
  excludePaths?: string[];
  maskFields?: string[];
  logRequestBody?: boolean;
  logResponseBody?: boolean;
  maxBodyLength?: number;
}

export class AuditLogger {
  private config: Required<AuditLoggerConfig>;

  constructor(config: AuditLoggerConfig = {}) {
    this.config = {
      excludePaths: ['/health', '/metrics'],
      maskFields: ['password', 'token', 'secret', 'apiKey'],
      logRequestBody: true,
      logResponseBody: false,
      maxBodyLength: 1024,
      ...config
    };
  }

  middleware = (req: Request, res: Response, next: NextFunction): void => {
    if (this.shouldSkip(req.path)) {
      return next();
    }

    const startTime = Date.now();
    const originalJson = res.json;
    let responseBody: unknown;

    // Capture response body if configured
    res.json = function(body: unknown) {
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

  private shouldSkip(path: string): boolean {
    return this.config.excludePaths.some(excludePath => 
      path.startsWith(excludePath) || path.match(excludePath)
    );
  }

  private createLogEntry({
    req,
    res,
    responseTime,
    responseBody
  }: {
    req: Request;
    res: Response;
    responseTime: number;
    responseBody?: unknown;
  }): AuditLogEntry {
    const entry: AuditLogEntry = {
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

  private sanitizeAndTruncate(data: unknown): unknown {
    const sanitized = this.maskSensitiveFields(JSON.parse(JSON.stringify(data)));
    const stringified = JSON.stringify(sanitized);
    
    if (stringified.length > this.config.maxBodyLength) {
      return stringified.substring(0, this.config.maxBodyLength) + '...';
    }

    return sanitized;
  }

  private maskSensitiveFields(obj: unknown): unknown {
    if (!obj || typeof obj !== 'object') {
      return obj;
    }

    const masked = Array.isArray(obj) ? [...obj] : { ...obj };

    for (const [key, value] of Object.entries(masked)) {
      if (this.config.maskFields.includes(key.toLowerCase())) {
        (masked as any)[key] = '***MASKED***';
      } else if (typeof value === 'object') {
        (masked as any)[key] = this.maskSensitiveFields(value);
      }
    }

    return masked;
  }

  private logAudit(entry: AuditLogEntry): void {
    monitoring.logEvent('audit.request', entry);

    // Log additional metrics
    monitoring.logMetrics(`audit.status_code.${entry.statusCode}`, 1);
    monitoring.logMetrics('audit.response_time', entry.responseTime);

    if (entry.error) {
      monitoring.logMetrics('audit.errors', 1);
    }
  }
}

// Default instance with common settings
export const defaultAuditLogger = new AuditLogger({
  excludePaths: ['/health', '/metrics', '/favicon.ico'],
  maskFields: ['password', 'token', 'secret', 'apiKey', 'authorization'],
  logRequestBody: true,
  logResponseBody: false,
  maxBodyLength: 1024
}); 