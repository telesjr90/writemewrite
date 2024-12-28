import { Request, Response, NextFunction } from 'express';
import { security } from '../services/security';
import { monitoring } from '../services/monitoring';

// CSRF Protection Middleware
export const csrfProtection = (req: Request, res: Response, next: NextFunction) => {
  const token = req.headers['x-csrf-token'] as string;
  
  if (!token || !security.validateCsrfToken(token)) {
    monitoring.logEvent('security_csrf_rejected', {
      path: req.path,
      method: req.method
    });
    return res.status(403).json({ error: 'Invalid CSRF token' });
  }

  next();
};

// Rate Limiting Middleware
export const rateLimit = (req: Request, res: Response, next: NextFunction) => {
  const userId = req.user?.id || req.ip;

  if (!security.checkRateLimit(userId)) {
    monitoring.logEvent('security_rate_limit_rejected', {
      userId,
      path: req.path
    });
    return res.status(429).json({ error: 'Too many requests' });
  }

  next();
};

// Security Headers Middleware
export const securityHeaders = (_req: Request, res: Response, next: NextFunction) => {
  const headers = security.getSecurityHeaders();
  Object.entries(headers).forEach(([key, value]) => {
    res.setHeader(key, value);
  });
  next();
};

// Input Validation Middleware
export function validateInput(schema: any) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!security.validateInput(req.body, schema)) {
      monitoring.logEvent('security_validation_rejected', {
        path: req.path,
        body: req.body
      });
      return res.status(400).json({ error: 'Invalid input' });
    }
    next();
  };
}

// Authorization Middleware
export function requirePermission(permission: string) {
  return (req: Request, res: Response, next: NextFunction) => {
    const userId = req.user?.id;
    
    if (!userId || !security.checkPermission(userId, permission)) {
      monitoring.logEvent('security_authorization_rejected', {
        userId,
        permission,
        path: req.path
      });
      return res.status(403).json({ error: 'Unauthorized' });
    }
    
    next();
  };
} 