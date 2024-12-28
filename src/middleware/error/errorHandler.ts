import { Request, Response, NextFunction } from 'express';
import { monitoring } from '../../services/monitoring';

export interface AppError extends Error {
  statusCode?: number;
  code?: string;
  details?: unknown;
  isOperational?: boolean;
}

interface ErrorResponse {
  error: {
    message: string;
    code?: string;
    details?: unknown;
  };
  requestId?: string;
}

export class ErrorHandler {
  middleware = (
    error: AppError,
    req: Request,
    res: Response,
    next: NextFunction // Required by Express
  ): void => {
    const statusCode = error.statusCode || 500;
    const isOperational = error.isOperational ?? statusCode < 500;

    // Log error
    this.logError(error, req, isOperational);

    // Send response
    const response: ErrorResponse = {
      error: {
        message: this.getErrorMessage(error, isOperational),
        code: error.code,
        details: process.env.NODE_ENV === 'development' ? error.details : undefined
      },
      requestId: req.headers['x-request-id'] as string
    };

    res.status(statusCode).json(response);
  };

  private logError(error: AppError, req: Request, isOperational: boolean): void {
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

    monitoring.logEvent(
      isOperational ? 'error.operational' : 'error.programming',
      errorData
    );

    monitoring.logMetrics(
      isOperational ? 'errors.operational' : 'errors.programming',
      1
    );

    if (!isOperational) {
      console.error('Programming Error:', errorData);
    }
  }

  private getErrorMessage(error: AppError, isOperational: boolean): string {
    if (process.env.NODE_ENV === 'development') {
      return error.message;
    }

    return isOperational
      ? error.message
      : 'An unexpected error occurred. Our team has been notified.';
  }
}

export const defaultErrorHandler = new ErrorHandler();

// Error creator utility functions
export function createError(
  message: string,
  statusCode: number,
  code?: string,
  details?: unknown
): AppError {
  const error = new Error(message) as AppError;
  error.statusCode = statusCode;
  error.code = code;
  error.details = details;
  error.isOperational = true;
  return error;
}

export function createBadRequestError(
  message: string,
  code?: string,
  details?: unknown
): AppError {
  return createError(message, 400, code || 'BAD_REQUEST', details);
}

export function createUnauthorizedError(
  message = 'Unauthorized',
  code?: string,
  details?: unknown
): AppError {
  return createError(message, 401, code || 'UNAUTHORIZED', details);
}

export function createForbiddenError(
  message = 'Forbidden',
  code?: string,
  details?: unknown
): AppError {
  return createError(message, 403, code || 'FORBIDDEN', details);
}

export function createNotFoundError(
  message = 'Not Found',
  code?: string,
  details?: unknown
): AppError {
  return createError(message, 404, code || 'NOT_FOUND', details);
} 