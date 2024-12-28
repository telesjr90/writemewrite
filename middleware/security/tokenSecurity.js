"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.defaultTokenSecurity = exports.TokenSecurity = void 0;
const jsonwebtoken_1 = require("jsonwebtoken");
const monitoring_1 = require("../../services/monitoring");
class TokenSecurity {
    constructor(config) {
        this.middleware = async (req, res, next) => {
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
                    id: payload.sub,
                    roles: payload.roles,
                    permissions: payload.permissions
                };
                // Refresh token if it's close to expiry
                if (this.shouldRefreshToken(payload)) {
                    const newToken = this.generateToken(req.user);
                    this.setTokenCookie(res, newToken);
                }
                monitoring_1.monitoring.logMetrics('token_security.valid_token', 1);
                next();
            }
            catch (error) {
                monitoring_1.monitoring.logMetrics('token_security.invalid_token', 1);
                monitoring_1.monitoring.logEvent('token_security.error', {
                    error: error instanceof Error ? error.message : 'Unknown error',
                    path: req.path
                });
                res.status(401).json({
                    error: 'Unauthorized',
                    message: error instanceof Error ? error.message : 'Invalid token'
                });
            }
        };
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
    generateToken(user) {
        return (0, jsonwebtoken_1.sign)({
            sub: user.id,
            roles: user.roles || [],
            permissions: user.permissions || []
        }, this.config.secret, {
            expiresIn: this.config.expiresIn,
            issuer: this.config.issuer,
            audience: this.config.audience
        });
    }
    generateRefreshToken(userId) {
        return (0, jsonwebtoken_1.sign)({ sub: userId, type: 'refresh' }, this.config.secret, {
            expiresIn: this.config.refreshExpiresIn,
            issuer: this.config.issuer
        });
    }
    shouldSkip(path) {
        return this.config.excludePaths.some(excludePath => path.startsWith(excludePath) || path.match(excludePath));
    }
    extractToken(req) {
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
    async verifyToken(token) {
        return new Promise((resolve, reject) => {
            (0, jsonwebtoken_1.verify)(token, this.config.secret, {
                issuer: this.config.issuer,
                audience: this.config.audience
            }, (err, decoded) => {
                if (err || !decoded) {
                    reject(err || new Error('Invalid token'));
                }
                else {
                    resolve(decoded);
                }
            });
        });
    }
    shouldRefreshToken(payload) {
        const expiryThreshold = 5 * 60; // 5 minutes
        const exp = payload.exp || 0;
        const now = Math.floor(Date.now() / 1000);
        return exp - now < expiryThreshold;
    }
    setTokenCookie(res, token) {
        res.cookie(this.config.cookieName, token, {
            httpOnly: true,
            secure: this.config.secureCookie,
            sameSite: 'strict',
            maxAge: 3600000 // 1 hour
        });
    }
}
exports.TokenSecurity = TokenSecurity;
// Default instance with common settings
exports.defaultTokenSecurity = new TokenSecurity({
    secret: process.env.JWT_SECRET || 'your-secret-key',
    expiresIn: '1h',
    refreshExpiresIn: '7d',
    excludePaths: ['/auth/login', '/auth/refresh', '/health', '/metrics']
});
