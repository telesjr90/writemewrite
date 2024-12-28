"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validationFactory = exports.ValidationMiddlewareFactory = void 0;
const monitoring_1 = require("../../services/monitoring");
const validationErrorHandler_1 = require("./validationErrorHandler");
class ValidationMiddlewareFactory {
    constructor() {
        this.defaultOptions = {
            abortEarly: false,
            allowUnknown: true,
            stripUnknown: true
        };
    }
    createMiddleware(config) {
        const { schema, location = 'body', options = {} } = config;
        const validationOptions = { ...this.defaultOptions, ...options };
        return async (req, res, next) => {
            try {
                const dataToValidate = location === 'headers' ? { ...req.headers } : req[location];
                const { error, value } = schema.validate(dataToValidate, validationOptions);
                if (error) {
                    monitoring_1.monitoring.logMetrics('validation.error', 1);
                    monitoring_1.monitoring.logEvent('validation.error', {
                        path: req.path,
                        location,
                        error: error.message
                    });
                    throw (0, validationErrorHandler_1.createValidationError)('Validation failed', error.details);
                }
                // Replace request data with validated data
                if (location !== 'headers') {
                    req[location] = value;
                }
                monitoring_1.monitoring.logMetrics('validation.success', 1);
                next();
            }
            catch (error) {
                next(error);
            }
        };
    }
    validate(config) {
        return this.createMiddleware(config);
    }
    body(schema, options) {
        return this.validate({ schema, location: 'body', options });
    }
    query(schema, options) {
        return this.validate({ schema, location: 'query', options });
    }
    params(schema, options) {
        return this.validate({ schema, location: 'params', options });
    }
    headers(schema, options) {
        return this.validate({ schema, location: 'headers', options });
    }
}
exports.ValidationMiddlewareFactory = ValidationMiddlewareFactory;
exports.validationFactory = new ValidationMiddlewareFactory();
