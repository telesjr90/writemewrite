import { Request, Response, NextFunction } from 'express';
import { BeliefSecurityError } from '../../errors/types';

export interface CORSConfig {
  allowedOrigins?: string[];
  allowedMethods?: string[];
  allowedHeaders?: string[];
  exposedHeaders?: string[];
  maxAge?: number;
  allowCredentials?: boolean;
}

export class CORSMiddleware {
  private config: CORSConfig;

  constructor(config: Partial<CORSConfig> = {}) {
    this.config = {
      allowedOrigins: ['*'],
      allowedMethods: ['GET', 'HEAD', 'PUT', 'PATCH', 'POST', 'DELETE'],
      allowedHeaders: ['Content-Type', 'Authorization'],
      exposedHeaders: [],
      maxAge: 86400,
      allowCredentials: false,
      ...config,
    };
  }

  public apply(req: Request, res: Response, next: NextFunction): void {
    try {
      const origin = req.headers.origin;

      // Handle CORS headers
      this.handleOrigin(origin, res);
      this.handleMethods(res);
      this.handleHeaders(req, res);
      this.handleCredentials(res);

      // Handle preflight requests
      if (req.method === 'OPTIONS') {
        this.handlePreflight(res);
        res.status(204).end();
        return;
      }

      next();
    } catch (error) {
      next(new BeliefSecurityError('Failed to apply CORS headers', {
        cause: error instanceof Error ? error : new Error(String(error)),
      }));
    }
  }

  private handleOrigin(origin: string | undefined, res: Response): void {
    if (!origin) {
      return;
    }

    if (this.config.allowedOrigins!.includes('*')) {
      res.setHeader('Access-Control-Allow-Origin', '*');
      return;
    }

    if (this.config.allowedOrigins!.includes(origin)) {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Vary', 'Origin');
      return;
    }

    throw new BeliefSecurityError('Origin not allowed', {
      details: { origin },
    });
  }

  private handleMethods(res: Response): void {
    res.setHeader(
      'Access-Control-Allow-Methods',
      this.config.allowedMethods!.join(',')
    );
  }

  private handleHeaders(req: Request, res: Response): void {
    // Handle allowed headers
    res.setHeader(
      'Access-Control-Allow-Headers',
      this.config.allowedHeaders!.join(', ')
    );

    // Handle exposed headers
    if (this.config.exposedHeaders!.length > 0) {
      res.setHeader(
        'Access-Control-Expose-Headers',
        this.config.exposedHeaders!.join(', ')
      );
    }
  }

  private handleCredentials(res: Response): void {
    if (this.config.allowCredentials) {
      res.setHeader('Access-Control-Allow-Credentials', 'true');
    }
  }

  private handlePreflight(res: Response): void {
    // Set max age for preflight requests
    res.setHeader('Access-Control-Max-Age', this.config.maxAge!.toString());
  }
} 