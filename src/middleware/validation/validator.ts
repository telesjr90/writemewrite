import { Request, Response, NextFunction } from 'express';
import { Schema, ValidationError, ValidationOptions, ValidationDetail } from '../../types/validation';
import { monitoring } from '../../services/monitoring';
import { createBadRequestError } from '../error/errorHandler';

export class Validator {
  constructor(private defaultOptions: ValidationOptions = {}) {
    this.defaultOptions = {
      abortEarly: false,
      allowUnknown: true,
      stripUnknown: true,
      ...defaultOptions
    };
  }

  validate = (schema: Schema, location: 'body' | 'query' | 'params' = 'body') => {
    return (req: Request, res: Response, next: NextFunction): void => {
      try {
        const { error, value } = schema.validate(
          req[location],
          this.defaultOptions
        );

        if (error) {
          throw this.transformValidationError(error);
        }

        // Replace request data with validated data
        req[location] = value;
        monitoring.logMetrics('validation.success', 1);
        next();
      } catch (error) {
        monitoring.logMetrics('validation.error', 1);
        monitoring.logEvent('validation.error', {
          path: req.path,
          location,
          error: error instanceof Error ? error.message : 'Unknown error'
        });
        next(error);
      }
    };
  };

  private transformValidationError(error: ValidationError): Error {
    const details: ValidationDetail[] = error.details.map(detail => ({
      path: detail.path.join('.'),
      message: detail.message,
      type: detail.type
    }));

    return createBadRequestError('Validation failed', 'VALIDATION_ERROR', details);
  }
}

export const defaultValidator = new Validator();

// Utility function to create validation middleware
export function validateRequest(
  schema: Schema,
  location: 'body' | 'query' | 'params' = 'body'
): (req: Request, res: Response, next: NextFunction) => void {
  return defaultValidator.validate(schema, location);
} 