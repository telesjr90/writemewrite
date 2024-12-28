"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validationErrorHandler = validationErrorHandler;
exports.createValidationError = createValidationError;
const monitoring_1 = require("../../services/monitoring");
function validationErrorHandler(error, req, res, next) {
    if (error.name === 'ValidationError') {
        const validationError = error;
        const details = validationError.details.map((detail) => ({
            field: detail.path.join('.'),
            message: detail.message,
            type: detail.type
        }));
        monitoring_1.monitoring.logMetrics('validation.error', 1);
        monitoring_1.monitoring.logEvent('validation.error', {
            path: req.path,
            method: req.method,
            details
        });
        const response = {
            error: 'Validation Error',
            details
        };
        res.status(400).json(response);
    }
    else {
        next(error);
    }
}
function createValidationError(message, details) {
    const error = new Error(message);
    error.name = 'ValidationError';
    error.details = details;
    return error;
}
