"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.defaultErrorHandler = exports.ErrorHandler = void 0;
exports.createError = createError;
exports.createBadRequestError = createBadRequestError;
exports.createUnauthorizedError = createUnauthorizedError;
exports.createForbiddenError = createForbiddenError;
exports.createNotFoundError = createNotFoundError;
const monitoring_1 = require("../../services/monitoring");
class ErrorHandler {
    constructor() {
        this.middleware = (error, req, res, next // Required by Express
        ) => {
            const statusCode = error.statusCode || 500;
            const isOperational = error.isOperational ?? statusCode < 500;
            // Log error
            this.logError(error, req, isOperational);
            // Send response
            const response = {
                error: {
                    message: this.getErrorMessage(error, isOperational),
                    code: error.code,
                    details: process.env.NODE_ENV === 'development' ? error.details : undefined
                },
                requestId: req.headers['x-request-id']
            };
            res.status(statusCode).json(response);
        };
    }
    logError(error, req, isOperational) {
        const errorData = {
            message: error.message,
            stack: error.stack,
            code: error.code,
            path: req.path,
            method: req.method,
            requestId: req.headers['x-request-id'],
            userId: req.user?.id,
            isOperational
        };
        monitoring_1.monitoring.logEvent(isOperational ? 'error.operational' : 'error.programming', errorData);
        monitoring_1.monitoring.logMetrics(isOperational ? 'errors.operational' : 'errors.programming', 1);
        if (!isOperational) {
            console.error('Programming Error:', errorData);
        }
    }
    getErrorMessage(error, isOperational) {
        if (process.env.NODE_ENV === 'development') {
            return error.message;
        }
        return isOperational
            ? error.message
            : 'An unexpected error occurred. Our team has been notified.';
    }
}
exports.ErrorHandler = ErrorHandler;
exports.defaultErrorHandler = new ErrorHandler();
// Error creator utility functions
function createError(message, statusCode, code, details) {
    const error = new Error(message);
    error.statusCode = statusCode;
    error.code = code;
    error.details = details;
    error.isOperational = true;
    return error;
}
function createBadRequestError(message, code, details) {
    return createError(message, 400, code || 'BAD_REQUEST', details);
}
function createUnauthorizedError(message = 'Unauthorized', code, details) {
    return createError(message, 401, code || 'UNAUTHORIZED', details);
}
function createForbiddenError(message = 'Forbidden', code, details) {
    return createError(message, 403, code || 'FORBIDDEN', details);
}
function createNotFoundError(message = 'Not Found', code, details) {
    return createError(message, 404, code || 'NOT_FOUND', details);
}
