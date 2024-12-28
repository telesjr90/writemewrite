import { Request, Response, NextFunction } from 'express';
import { validationFactory } from './validationMiddlewareFactory';
import {
  loginSchema,
  registerSchema,
  refreshTokenSchema,
  resetPasswordSchema,
  forgotPasswordSchema
} from '../../schemas/validation/authValidation';

export const validateLogin = validationFactory.body(loginSchema);
export const validateRegistration = validationFactory.body(registerSchema);
export const validateRefreshToken = validationFactory.body(refreshTokenSchema);
export const validateResetPassword = validationFactory.body(resetPasswordSchema);
export const validateForgotPassword = validationFactory.body(forgotPasswordSchema);

export const validateAuthHeader = validationFactory.headers(
  refreshTokenSchema.keys({
    authorization: refreshTokenSchema.extract('refreshToken')
      .required()
      .messages({
        'any.required': 'Authorization header is required'
      })
  })
);

// Utility middleware to extract token from Authorization header
export function extractAuthToken(req: Request, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  if (!authHeader) {
    return next();
  }

  const [type, token] = authHeader.split(' ');
  if (type.toLowerCase() !== 'bearer') {
    return next();
  }

  req.body = {
    ...req.body,
    refreshToken: token
  };

  next();
} 