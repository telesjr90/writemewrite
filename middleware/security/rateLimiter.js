"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.analysisLimiter = exports.authLimiter = exports.apiLimiter = exports.createRateLimiter = void 0;
const express_rate_limit_1 = __importDefault(require("express-rate-limit"));
const createRateLimiter = (config) => {
    return (0, express_rate_limit_1.default)({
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
            return req.headers['x-forwarded-for'] || req.ip;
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
exports.createRateLimiter = createRateLimiter;
// Create specific rate limiters for different endpoints
exports.apiLimiter = (0, exports.createRateLimiter)({
    windowMs: 15 * 60 * 1000,
    maxRequests: 100
});
exports.authLimiter = (0, exports.createRateLimiter)({
    windowMs: 60 * 60 * 1000,
    maxRequests: 5,
    skipSuccessfulRequests: true
});
exports.analysisLimiter = (0, exports.createRateLimiter)({
    windowMs: 60 * 60 * 1000,
    maxRequests: 20
});
