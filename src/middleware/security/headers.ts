import { Request, Response, NextFunction } from 'express';
import { BeliefSecurityError } from '../../errors/types';

export interface CSPDirectives {
  [key: string]: string[];
}

export interface SecurityHeadersConfig {
  contentSecurityPolicy?: {
    directives: CSPDirectives;
  };
  hstsMaxAge?: number;
  hstsIncludeSubDomains?: boolean;
  hstsPreload?: boolean;
  permissionsPolicy?: {
    [key: string]: string[];
  };
}

export class SecurityHeadersMiddleware {
  private config: SecurityHeadersConfig;

  constructor(config: Partial<SecurityHeadersConfig> = {}) {
    this.config = {
      contentSecurityPolicy: {
        directives: {
          'default-src': ["'self'"],
          'script-src': ["'self'"],
          'style-src': ["'self'"],
          'img-src': ["'self'"],
          'connect-src': ["'self'"],
          'font-src': ["'self'"],
          'object-src': ["'none'"],
          'media-src': ["'self'"],
          'frame-src': ["'none'"],
          'base-uri': ["'self'"],
          'form-action': ["'self'"],
          'frame-ancestors': ["'none'"],
          'upgrade-insecure-requests': [],
        },
      },
      hstsMaxAge: 15552000,
      hstsIncludeSubDomains: true,
      hstsPreload: true,
      permissionsPolicy: {
        'camera': [],
        'microphone': [],
        'geolocation': [],
        'payment': [],
        'usb': [],
        'fullscreen': ["'self'"],
      },
      ...config,
    };
  }

  public apply(req: Request, res: Response, next: NextFunction): void {
    try {
      // Basic security headers
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('X-Frame-Options', 'DENY');
      res.setHeader('X-XSS-Protection', '1; mode=block');

      // Content Security Policy
      this.applyCSP(res);

      // HTTP Strict Transport Security
      this.applyHSTS(res);

      // DNS Prefetch Control
      res.setHeader('X-DNS-Prefetch-Control', 'off');

      // Expect-CT
      res.setHeader('Expect-CT', 'max-age=86400, enforce');

      // Permissions Policy
      this.applyPermissionsPolicy(res);

      // Referrer Policy
      res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');

      next();
    } catch (error) {
      next(new BeliefSecurityError('Failed to set security headers', {
        cause: error instanceof Error ? error : new Error(String(error)),
      }));
    }
  }

  private applyCSP(res: Response): void {
    const { directives } = this.config.contentSecurityPolicy!;
    const policy = Object.entries(directives)
      .map(([key, values]) => {
        if (values.length === 0) {
          return key;
        }
        return `${key} ${values.join(' ')}`;
      })
      .join('; ');

    res.setHeader('Content-Security-Policy', policy);
  }

  private applyHSTS(res: Response): void {
    const { hstsMaxAge, hstsIncludeSubDomains, hstsPreload } = this.config;
    let header = `max-age=${hstsMaxAge}`;

    if (hstsIncludeSubDomains) {
      header += '; includeSubDomains';
    }

    if (hstsPreload) {
      header += '; preload';
    }

    res.setHeader('Strict-Transport-Security', header);
  }

  private applyPermissionsPolicy(res: Response): void {
    const policy = Object.entries(this.config.permissionsPolicy!)
      .map(([feature, values]) => {
        if (values.length === 0) {
          return `${feature}=()`;
        }
        return `${feature}=${values.join(' ')}`;
      })
      .join(', ');

    res.setHeader('Permissions-Policy', policy);
  }
} 