import { Request, Response, NextFunction } from 'express';
import { verify, sign, JwtPayload } from 'jsonwebtoken';
import { monitoring } from '../../services/monitoring';

interface TokenSecurityConfig {
  secret: string;
  expiresIn?: string | number;
  refreshExpiresIn?: string | number;
  issuer?: string;
  audience?: string;
  excludePaths?: string[];
  cookieName?: string;
  secureCookie?: boolean;
}

export class TokenSecurity {
  private config: Required<TokenSecurityConfig>;

  constructor(config: TokenSecurityConfig) {
    if (!config.secret) {
      throw new Error('JWT secret is required');
    }

    this.config = {
      expiresIn: '1h',
      refreshExpiresIn: '7d',
      issuer: 'domain-analyzer',
      audience: 'domain-analyzer-client',
      excludePaths: ['/auth/login', '/auth/refresh', '/health'],
      cookieName: 'access_token',
      secureCookie: process.env.NODE_ENV === 'production',
      ...config
    };
  }

  middleware = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (this.shouldSkip(req.path)) {
        return next();
      }

      const token = this.extractToken(req);
      if (!token) {
        throw new Error('No token provided');
      }

      const payload = await this.verifyToken(token);
      req.user = {
        id: payload.sub!,
        roles: payload.roles as string[],
        permissions: payload.permissions as string[]
      };

      // Refresh token if it's close to expiry
      if (this.shouldRefreshToken(payload)) {
        const newToken = this.generateToken(req.user);
        this.setTokenCookie(res, newToken);
      }

      monitoring.logMetrics('token_security.valid_token', 1);
      next();
    } catch (error) {
      monitoring.logMetrics('token_security.invalid_token', 1);
      monitoring.logEvent('token_security.error', {
        error: error instanceof Error ? error.message : 'Unknown error',
        path: req.path
      });

      res.status(401).json({
        error: 'Unauthorized',
        message: error instanceof Error ? error.message : 'Invalid token'
      });
    }
  };

  generateToken(user: { id: string; roles?: string[]; permissions?: string[] }): string {
    return sign(
      {
        sub: user.id,
        roles: user.roles || [],
        permissions: user.permissions || []
      },
      this.config.secret,
      {
        expiresIn: this.config.expiresIn,
        issuer: this.config.issuer,
        audience: this.config.audience
      }
    );
  }

  generateRefreshToken(userId: string): string {
    return sign(
      { sub: userId, type: 'refresh' },
      this.config.secret,
      {
        expiresIn: this.config.refreshExpiresIn,
        issuer: this.config.issuer
      }
    );
  }

  private shouldSkip(path: string): boolean {
    return this.config.excludePaths.some(excludePath => 
      path.startsWith(excludePath) || path.match(excludePath)
    );
  }

  private extractToken(req: Request): string | null {
    // Check Authorization header
    const authHeader = req.headers.authorization;
    if (authHeader?.startsWith('Bearer ')) {
      return authHeader.substring(7);
    }

    // Check cookie
    const cookie = req.cookies?.[this.config.cookieName];
    if (cookie) {
      return cookie;
    }

    return null;
  }

  private async verifyToken(token: string): Promise<JwtPayload> {
    return new Promise((resolve, reject) => {
      verify(token, this.config.secret, {
        issuer: this.config.issuer,
        audience: this.config.audience
      }, (err, decoded) => {
        if (err || !decoded) {
          reject(err || new Error('Invalid token'));
        } else {
          resolve(decoded as JwtPayload);
        }
      });
    });
  }

  private shouldRefreshToken(payload: JwtPayload): boolean {
    const expiryThreshold = 5 * 60; // 5 minutes
    const exp = payload.exp || 0;
    const now = Math.floor(Date.now() / 1000);
    
    return exp - now < expiryThreshold;
  }

  private setTokenCookie(res: Response, token: string): void {
    res.cookie(this.config.cookieName, token, {
      httpOnly: true,
      secure: this.config.secureCookie,
      sameSite: 'strict',
      maxAge: 3600000 // 1 hour
    });
  }
}

// Default instance with common settings
export const defaultTokenSecurity = new TokenSecurity({
  secret: process.env.JWT_SECRET || 'your-secret-key',
  expiresIn: '1h',
  refreshExpiresIn: '7d',
  excludePaths: ['/auth/login', '/auth/refresh', '/health', '/metrics']
}); 