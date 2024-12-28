import { Request, Response, NextFunction } from 'express';
import { ValidationError } from 'joi';
import { monitoring } from '../../services/monitoring';

interface ValidationErrorDetail {
  path: string[];
  message: string;
  type: string;
}

interface ValidationErrorResponse {
  error: string;
  details: {
    field: string;
    message: string;
    type: string;
  }[];
}

export function validationErrorHandler(
  error: Error,
  req: Request,
  res: Response,
  next: NextFunction
): void {
  if (error.name === 'ValidationError') {
    const validationError = error as ValidationError;
    const details = validationError.details.map((detail: ValidationErrorDetail) => ({
      field: detail.path.join('.'),
      message: detail.message,
      type: detail.type
    }));

    monitoring.logMetrics('validation.error', 1);
    monitoring.logEvent('validation.error', {
      path: req.path,
      method: req.method,
      details
    });

    const response: ValidationErrorResponse = {
      error: 'Validation Error',
      details
    };

    res.status(400).json(response);
  } else {
    next(error);
  }
}

export function createValidationError(message: string, details: ValidationErrorDetail[]): ValidationError {
  const error = new Error(message) as ValidationError;
  error.name = 'ValidationError';
  error.details = details;
  return error;
} 