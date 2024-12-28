import { Request, Response, NextFunction } from 'express';
import { OAuthService } from '../../utils/auth/oauth';
import { BeliefAuthenticationError } from '../../errors/types';
import { JWTService } from '../../utils/auth/jwt';
import { SessionService } from '../../utils/auth/session';

export interface OAuthMiddlewareConfig {
  oauthService: OAuthService;
  jwtService: JWTService;
  sessionService: SessionService;
  callbackPath: string;
  providers: string[];
}

export class OAuthMiddleware {
  private readonly oauthService: OAuthService;
  private readonly jwtService: JWTService;
  private readonly sessionService: SessionService;
  private readonly callbackPath: string;
  private readonly providers: string[];

  constructor(config: OAuthMiddlewareConfig) {
    this.oauthService = config.oauthService;
    this.jwtService = config.jwtService;
    this.sessionService = config.sessionService;
    this.callbackPath = config.callbackPath;
    this.providers = config.providers;
  }

  public initializeAuth = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const { provider } = req.params;

      if (!this.providers.includes(provider)) {
        throw new BeliefAuthenticationError('Unsupported OAuth provider', {
          details: { provider },
        });
      }

      const state = await this.oauthService.generateState();
      const sessionId = await this.sessionService.createSession({
        userId: 'oauth-state',
        data: { state, provider },
      });

      const authUrl = await this.oauthService.getAuthorizationUrl(provider, state);
      res.redirect(authUrl);
    } catch (error) {
      next(
        new BeliefAuthenticationError('Failed to initialize OAuth flow', {
          cause: error instanceof Error ? error : new Error(String(error)),
        })
      );
    }
  };

  public handleCallback = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const { code, state } = req.query;
      const { provider } = req.params;

      if (!code || !state || typeof code !== 'string' || typeof state !== 'string') {
        throw new BeliefAuthenticationError('Invalid OAuth callback parameters');
      }

      // Validate state
      const stateSession = await this.sessionService.getSession('oauth-state');
      if (!stateSession || stateSession.data.state !== state) {
        throw new BeliefAuthenticationError('Invalid OAuth state');
      }

      // Exchange code for tokens
      const tokens = await this.oauthService.exchangeCodeForTokens(provider, code);

      // Get user info
      const userInfo = await this.oauthService.getUserInfo(provider, tokens.accessToken);

      // Create user session
      const sessionId = await this.sessionService.createSession({
        userId: userInfo.id,
        data: {
          provider,
          email: userInfo.email,
          name: userInfo.name,
          refreshToken: tokens.refreshToken,
        },
      });

      // Generate JWT
      const accessToken = await this.jwtService.generateAccessToken({
        sub: userInfo.id,
        email: userInfo.email,
        sessionId,
      });

      // Clean up OAuth state session
      await this.sessionService.deleteSession('oauth-state');

      // Return tokens
      res.json({
        accessToken,
        user: {
          id: userInfo.id,
          email: userInfo.email,
          name: userInfo.name,
        },
      });
    } catch (error) {
      next(
        new BeliefAuthenticationError('Failed to handle OAuth callback', {
          cause: error instanceof Error ? error : new Error(String(error)),
        })
      );
    }
  };

  public refreshToken = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const { sessionId } = req.params;
      const session = await this.sessionService.getSession(sessionId);

      if (!session) {
        throw new BeliefAuthenticationError('Invalid session');
      }

      const { provider, refreshToken } = session.data;
      if (!refreshToken) {
        throw new BeliefAuthenticationError('No refresh token available');
      }

      // Refresh OAuth tokens
      const tokens = await this.oauthService.refreshTokens(provider, refreshToken);

      // Update session
      await this.sessionService.updateSession(sessionId, {
        data: {
          ...session.data,
          refreshToken: tokens.refreshToken,
        },
      });

      // Generate new JWT
      const accessToken = await this.jwtService.generateAccessToken({
        sub: session.userId,
        email: session.data.email,
        sessionId,
      });

      res.json({ accessToken });
    } catch (error) {
      next(
        new BeliefAuthenticationError('Failed to refresh token', {
          cause: error instanceof Error ? error : new Error(String(error)),
        })
      );
    }
  };

  public revokeAccess = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const { sessionId } = req.params;
      const session = await this.sessionService.getSession(sessionId);

      if (!session) {
        throw new BeliefAuthenticationError('Invalid session');
      }

      const { provider, refreshToken } = session.data;
      if (refreshToken) {
        await this.oauthService.revokeToken(provider, refreshToken);
      }

      await this.sessionService.deleteSession(sessionId);
      res.status(204).end();
    } catch (error) {
      next(
        new BeliefAuthenticationError('Failed to revoke access', {
          cause: error instanceof Error ? error : new Error(String(error)),
        })
      );
    }
  };
} 