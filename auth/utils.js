"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.isTokenExpired = exports.sanitizeUser = exports.validatePassword = exports.verifyRefreshToken = exports.generateRefreshToken = exports.generateToken = exports.comparePasswords = exports.hashPassword = void 0;
const bcrypt_1 = __importDefault(require("bcrypt"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const config_1 = require("../logging/config");
const hashPassword = async (password) => {
    const saltRounds = 10;
    return await bcrypt_1.default.hash(password, saltRounds);
};
exports.hashPassword = hashPassword;
const comparePasswords = async (password, hash) => {
    return await bcrypt_1.default.compare(password, hash);
};
exports.comparePasswords = comparePasswords;
const generateToken = (user) => {
    return jsonwebtoken_1.default.sign({
        id: user.id,
        email: user.email,
        role: user.role
    }, process.env.JWT_SECRET || 'your-secret-key', {
        expiresIn: '24h'
    });
};
exports.generateToken = generateToken;
const generateRefreshToken = (user) => {
    return jsonwebtoken_1.default.sign({
        id: user.id,
        tokenVersion: user.tokenVersion
    }, process.env.REFRESH_TOKEN_SECRET || 'your-refresh-secret', {
        expiresIn: '7d'
    });
};
exports.generateRefreshToken = generateRefreshToken;
const verifyRefreshToken = (token) => {
    try {
        return jsonwebtoken_1.default.verify(token, process.env.REFRESH_TOKEN_SECRET || 'your-refresh-secret');
    }
    catch (error) {
        config_1.logger.error('Refresh token verification failed', { error });
        return null;
    }
};
exports.verifyRefreshToken = verifyRefreshToken;
const validatePassword = (password) => {
    // At least 8 characters
    // At least one uppercase letter
    // At least one lowercase letter
    // At least one number
    // At least one special character
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
    return passwordRegex.test(password);
};
exports.validatePassword = validatePassword;
const sanitizeUser = (user) => {
    const { password, tokenVersion, ...sanitizedUser } = user;
    return sanitizedUser;
};
exports.sanitizeUser = sanitizeUser;
const isTokenExpired = (token) => {
    try {
        const decoded = jsonwebtoken_1.default.decode(token);
        if (!decoded.exp)
            return true;
        // Add 5 minute buffer
        return decoded.exp * 1000 < Date.now() + 5 * 60 * 1000;
    }
    catch (error) {
        config_1.logger.error('Token expiration check failed', { error });
        return true;
    }
};
exports.isTokenExpired = isTokenExpired;
