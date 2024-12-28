import { BaseError, ValidationError, ProcessingError } from './types';
import { logger } from '../logging/config';
import { errorMonitor } from './monitoring';

export const handleValidationError = (
    message: string,
    details?: any
): ValidationError => {
    const error = new ValidationError(message, details);
    errorMonitor.trackError(error);
    return error;
};

export const handleProcessingError = (
    message: string,
    details?: any
): ProcessingError => {
    const error = new ProcessingError(message, details);
    errorMonitor.trackError(error);
    return error;
};

export const isOperationalError = (error: Error): boolean => {
    if (error instanceof BaseError) {
        return error.status < 500;
    }
    return false;
};

export const formatError = (error: Error): string => {
    if (error instanceof BaseError) {
        return `[${error.code}] ${error.message}${
            error.details ? ` - ${JSON.stringify(error.details)}` : ''
        }`;
    }
    return error.message;
};

export const logError = (error: Error, context?: any): void => {
    const errorDetails = {
        name: error.name,
        message: error.message,
        stack: error.stack,
        isOperational: isOperationalError(error),
        context
    };

    if (error instanceof BaseError) {
        Object.assign(errorDetails, {
            code: error.code,
            status: error.status,
            details: error.details
        });
    }

    logger.error('Error occurred', errorDetails);
}; 