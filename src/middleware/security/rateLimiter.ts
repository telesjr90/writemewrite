import rateLimit from 'express-rate-limit';
import { RateLimiterConfig } from '../../types/config';

export const createRateLimiter = (config: RateLimiterConfig) => {
  return rateLimit({
    windowMs: config.windowMs || 15 * 60 * 1000, // Default 15 minutes
    max: config.maxRequests || 100, // Default 100 requests per windowMs
    message: {
      error: 'Too many requests, please try again later.',
      code: 'RATE_LIMIT_EXCEEDED'
    },
    standardHeaders: true,
    legacyHeaders: false,
    skipSuccessfulRequests: config.skipSuccessfulRequests || false,
    keyGenerator: (req) => {
      // Use X-Forwarded-For header if behind proxy, otherwise use IP
      return req.headers['x-forwarded-for'] as string || req.ip;
    },
    handler: (req, res) => {
      res.status(429).json({
        error: 'Too many requests, please try again later.',
        code: 'RATE_LIMIT_EXCEEDED',
        retryAfter: res.getHeader('Retry-After')
      });
    },
    skip: (req) => {
      // Skip rate limiting for health checks and options requests
      return req.path === '/health' || req.method === 'OPTIONS';
    }
  });
};

// Create specific rate limiters for different endpoints
export const apiLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  maxRequests: 100
});

export const authLimiter = createRateLimiter({
  windowMs: 60 * 60 * 1000,
  maxRequests: 5,
  skipSuccessfulRequests: true
});

export const analysisLimiter = createRateLimiter({
  windowMs: 60 * 60 * 1000,
  maxRequests: 20
}); 