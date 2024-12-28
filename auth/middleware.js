"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.roleMiddleware = exports.authMiddleware = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const userApi_1 = require("../api/userApi");
const config_1 = require("../logging/config");
const authMiddleware = async (req, res, next) => {
    try {
        const token = extractToken(req);
        if (!token) {
            return res.status(401).json({
                message: 'Authentication required'
            });
        }
        const decoded = verifyToken(token);
        if (!decoded) {
            return res.status(401).json({
                message: 'Invalid token'
            });
        }
        const user = await userApi_1.UserApi.getCurrentUser();
        if (!user) {
            return res.status(401).json({
                message: 'User not found'
            });
        }
        req.user = user;
        next();
    }
    catch (error) {
        config_1.logger.error('Auth middleware error', { error });
        return res.status(401).json({
            message: 'Authentication failed'
        });
    }
};
exports.authMiddleware = authMiddleware;
const roleMiddleware = (roles) => {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({
                message: 'Authentication required'
            });
        }
        if (!roles.includes(req.user.role)) {
            return res.status(403).json({
                message: 'Insufficient permissions'
            });
        }
        next();
    };
};
exports.roleMiddleware = roleMiddleware;
const extractToken = (req) => {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith('Bearer ')) {
        return null;
    }
    return authHeader.split(' ')[1];
};
const verifyToken = (token) => {
    try {
        return jsonwebtoken_1.default.verify(token, process.env.JWT_SECRET || 'your-secret-key');
    }
    catch (error) {
        config_1.logger.error('Token verification failed', { error });
        return null;
    }
};
