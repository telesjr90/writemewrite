import { Request, Response, NextFunction } from 'express';
import { Schema } from 'joi';
import { monitoring } from '../../services/monitoring';
import { createValidationError } from './validationErrorHandler';

export interface ValidationOptions {
  abortEarly?: boolean;
  allowUnknown?: boolean;
  stripUnknown?: boolean;
}

export interface ValidationConfig {
  schema: Schema;
  location?: 'body' | 'query' | 'params' | 'headers';
  options?: ValidationOptions;
}

export class ValidationMiddlewareFactory {
  private defaultOptions: ValidationOptions = {
    abortEarly: false,
    allowUnknown: true,
    stripUnknown: true
  };

  createMiddleware(config: ValidationConfig) {
    const { schema, location = 'body', options = {} } = config;
    const validationOptions = { ...this.defaultOptions, ...options };

    return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
      try {
        const dataToValidate = location === 'headers' ? { ...req.headers } : req[location];
        const { error, value } = schema.validate(dataToValidate, validationOptions);

        if (error) {
          monitoring.logMetrics('validation.error', 1);
          monitoring.logEvent('validation.error', {
            path: req.path,
            location,
            error: error.message
          });
          throw createValidationError('Validation failed', error.details);
        }

        // Replace request data with validated data
        if (location !== 'headers') {
          req[location] = value;
        }

        monitoring.logMetrics('validation.success', 1);
        next();
      } catch (error) {
        next(error);
      }
    };
  }

  validate(config: ValidationConfig) {
    return this.createMiddleware(config);
  }

  body(schema: Schema, options?: ValidationOptions) {
    return this.validate({ schema, location: 'body', options });
  }

  query(schema: Schema, options?: ValidationOptions) {
    return this.validate({ schema, location: 'query', options });
  }

  params(schema: Schema, options?: ValidationOptions) {
    return this.validate({ schema, location: 'params', options });
  }

  headers(schema: Schema, options?: ValidationOptions) {
    return this.validate({ schema, location: 'headers', options });
  }
}

export const validationFactory = new ValidationMiddlewareFactory(); 