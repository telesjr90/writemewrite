"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.defaultValidator = exports.Validator = void 0;
exports.validateRequest = validateRequest;
const monitoring_1 = require("../../services/monitoring");
const errorHandler_1 = require("../error/errorHandler");
class Validator {
    constructor(defaultOptions = {}) {
        this.defaultOptions = defaultOptions;
        this.validate = (schema, location = 'body') => {
            return (req, res, next) => {
                try {
                    const { error, value } = schema.validate(req[location], this.defaultOptions);
                    if (error) {
                        throw this.transformValidationError(error);
                    }
                    // Replace request data with validated data
                    req[location] = value;
                    monitoring_1.monitoring.logMetrics('validation.success', 1);
                    next();
                }
                catch (error) {
                    monitoring_1.monitoring.logMetrics('validation.error', 1);
                    monitoring_1.monitoring.logEvent('validation.error', {
                        path: req.path,
                        location,
                        error: error instanceof Error ? error.message : 'Unknown error'
                    });
                    next(error);
                }
            };
        };
        this.defaultOptions = {
            abortEarly: false,
            allowUnknown: true,
            stripUnknown: true,
            ...defaultOptions
        };
    }
    transformValidationError(error) {
        const details = error.details.map(detail => ({
            path: detail.path.join('.'),
            message: detail.message,
            type: detail.type
        }));
        return (0, errorHandler_1.createBadRequestError)('Validation failed', 'VALIDATION_ERROR', details);
    }
}
exports.Validator = Validator;
exports.defaultValidator = new Validator();
// Utility function to create validation middleware
function validateRequest(schema, location = 'body') {
    return exports.defaultValidator.validate(schema, location);
}
