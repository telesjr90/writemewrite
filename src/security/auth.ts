import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';
import { Request, Response, NextFunction } from 'express';
import { logger } from '../logging/config';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';
const SALT_ROUNDS = 10;

interface AuthUser {
    id: string;
    role: string;
}

export const generateToken = (user: AuthUser): string => {
    return jwt.sign(
        { id: user.id, role: user.role },
        JWT_SECRET,
        { expiresIn: '24h' }
    );
};

export const verifyToken = (token: string): AuthUser => {
    return jwt.verify(token, JWT_SECRET) as AuthUser;
};

export const hashPassword = async (password: string): Promise<string> => {
    return bcrypt.hash(password, SALT_ROUNDS);
};

export const comparePassword = async (
    password: string,
    hash: string
): Promise<boolean> => {
    return bcrypt.compare(password, hash);
};

export const authMiddleware = (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        const token = req.headers.authorization?.split(' ')[1];
        
        if (!token) {
            throw new Error('No token provided');
        }

        const decoded = verifyToken(token);
        req.user = decoded;
        next();
    } catch (error) {
        logger.warn('Authentication failed', {
            ip: req.ip,
            error: error.message
        });
        res.status(401).json({
            error: 'Authentication failed',
            details: error.message
        });
    }
};

export const roleMiddleware = (allowedRoles: string[]) => {
    return (req: Request, res: Response, next: NextFunction) => {
        if (!req.user || !allowedRoles.includes(req.user.role)) {
            logger.warn('Unauthorized access attempt', {
                ip: req.ip,
                user: req.user,
                requiredRoles: allowedRoles
            });
            return res.status(403).json({
                error: 'Unauthorized',
                details: 'Insufficient permissions'
            });
        }
        next();
    };
}; 