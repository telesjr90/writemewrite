import { Request, Response, NextFunction } from 'express';
import { BaseError } from './types';
import { logger } from '../logging/config';
import { monitoringConfig } from '../monitoring/config';

export const errorHandler = (
    error: Error,
    req: Request,
    res: Response,
    next: NextFunction
) => {
    // Log the error
    logger.error('Error occurred', {
        error: {
            name: error.name,
            message: error.message,
            stack: error.stack,
            code: error instanceof BaseError ? error.code : 'UNKNOWN_ERROR'
        },
        request: {
            method: req.method,
            path: req.path,
            query: req.query,
            body: req.body,
            ip: req.ip
        }
    });

    // Handle known errors
    if (error instanceof BaseError) {
        return res.status(error.status).json({
            error: error.code,
            message: error.message,
            details: error.details
        });
    }

    // Handle unknown errors
    const isProduction = process.env.NODE_ENV === 'production';
    
    return res.status(500).json({
        error: 'INTERNAL_SERVER_ERROR',
        message: isProduction 
            ? 'An unexpected error occurred' 
            : error.message,
        details: isProduction ? undefined : error.stack
    });
};

export const asyncHandler = (
    fn: (req: Request, res: Response, next: NextFunction) => Promise<any>
) => {
    return (req: Request, res: Response, next: NextFunction) => {
        Promise.resolve(fn(req, res, next)).catch(next);
    };
}; 