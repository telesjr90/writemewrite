import { z } from 'zod';

export interface ErrorDetails {
  [key: string]: unknown;
}

export class BeliefSystemError extends Error {
  readonly code: string;
  readonly details?: ErrorDetails;

  constructor(message: string, code: string, details?: ErrorDetails) {
    super(message);
    this.name = this.constructor.name;
    this.code = code;
    this.details = details;
    Error.captureStackTrace(this, this.constructor);
  }
}

export class BeliefValidationError extends BeliefSystemError {
  constructor(message: string, details?: ErrorDetails) {
    super(message, 'VALIDATION_ERROR', details);
  }
}

export class BeliefRateLimitError extends BeliefSystemError {
  constructor(message: string, details?: ErrorDetails) {
    super(message, 'RATE_LIMIT_ERROR', details);
  }
}

export class BeliefAuthenticationError extends BeliefSystemError {
  constructor(message: string, details?: ErrorDetails) {
    super(message, 'AUTHENTICATION_ERROR', details);
  }
}

export class BeliefAuthorizationError extends BeliefSystemError {
  constructor(message: string, details?: ErrorDetails) {
    super(message, 'AUTHORIZATION_ERROR', details);
  }
}

export class BeliefSecurityError extends BeliefSystemError {
  constructor(message: string, details?: ErrorDetails) {
    super(message, 'SECURITY_ERROR', details);
  }
}

export class BeliefSanitizationError extends BeliefSystemError {
  constructor(message: string, details?: ErrorDetails) {
    super(message, 'SANITIZATION_ERROR', details);
  }
}

export class BeliefSessionError extends BeliefSystemError {
  constructor(message: string, details?: ErrorDetails) {
    super(message, 'SESSION_ERROR', details);
  }
}

export class BeliefTokenError extends BeliefSystemError {
  constructor(message: string, details?: ErrorDetails) {
    super(message, 'TOKEN_ERROR', details);
  }
} 