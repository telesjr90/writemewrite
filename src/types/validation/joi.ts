import { Schema as JoiSchema, ValidationError as JoiValidationError } from 'joi';

export interface ValidationDetail {
  path: string[];
  message: string;
  type: string;
}

export interface ValidationResult {
  error?: JoiValidationError;
  value: unknown;
}

export interface ValidationOptions {
  abortEarly?: boolean;
  allowUnknown?: boolean;
  stripUnknown?: boolean;
}

export type Schema = JoiSchema;
export type ValidationError = JoiValidationError;

export interface ValidationContext {
  path: string[];
  value: unknown;
  label?: string;
}

export interface ValidationMessage {
  key: string;
  template: string;
  context?: ValidationContext;
}

export interface ValidationRule {
  name: string;
  args?: Record<string, unknown>;
  message?: string | ValidationMessage;
}

export interface ValidationConfig {
  rules?: ValidationRule[];
  messages?: Record<string, string>;
} 