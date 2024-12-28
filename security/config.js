"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.sanitizeInput = exports.validatePassword = exports.securityConfig = void 0;
exports.securityConfig = {
    auth: {
        tokenExpiration: '24h',
        refreshTokenExpiration: '7d',
        passwordMinLength: 8,
        passwordRequirements: {
            minLength: 8,
            requireUppercase: true,
            requireLowercase: true,
            requireNumbers: true,
            requireSpecialChars: true
        }
    },
    rateLimit: {
        window: 15 * 60 * 1000, // 15 minutes
        max: 100
    },
    cors: {
        allowedOrigins: process.env.ALLOWED_ORIGINS?.split(',') || ['http://localhost:3000'],
        allowedMethods: ['GET', 'POST'],
        allowedHeaders: ['Content-Type', 'Authorization']
    },
    sanitization: {
        maxInputLength: 1000000, // 1MB
        allowedTags: [], // No HTML tags allowed
        allowedAttributes: {}
    },
    monitoring: {
        logFailedAttempts: true,
        notifyOnBruteForce: true,
        bruteForceThreshold: 5
    }
};
const validatePassword = (password) => {
    const { passwordRequirements } = exports.securityConfig.auth;
    return (password.length >= passwordRequirements.minLength &&
        (/[A-Z]/.test(password) || !passwordRequirements.requireUppercase) &&
        (/[a-z]/.test(password) || !passwordRequirements.requireLowercase) &&
        (/[0-9]/.test(password) || !passwordRequirements.requireNumbers) &&
        (/[^A-Za-z0-9]/.test(password) || !passwordRequirements.requireSpecialChars));
};
exports.validatePassword = validatePassword;
const sanitizeInput = (input) => {
    // Remove any HTML tags
    let sanitized = input.replace(/<[^>]*>/g, '');
    // Trim to max length
    if (sanitized.length > exports.securityConfig.sanitization.maxInputLength) {
        sanitized = sanitized.slice(0, exports.securityConfig.sanitization.maxInputLength);
    }
    return sanitized;
};
exports.sanitizeInput = sanitizeInput;
