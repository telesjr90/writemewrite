import { Schema as JoiSchema, ValidationError as JoiValidationError } from 'joi';

export interface JoiValidationDetail {
  message: string;
  path: Array<string | number>;
  type: string;
  context?: {
    [key: string]: unknown;
    key?: string;
    label?: string;
    value?: unknown;
  };
}

export interface JoiValidationResult<T = unknown> {
  error?: JoiValidationError;
  value: T;
  warning?: JoiValidationError;
}

export interface JoiValidationOptions {
  abortEarly?: boolean;
  allowUnknown?: boolean;
  stripUnknown?: boolean;
  convert?: boolean;
  presence?: 'optional' | 'required' | 'forbidden';
  context?: Record<string, unknown>;
  messages?: Record<string, string>;
}

export type { JoiSchema, JoiValidationError };

// Helper type for extracting inferred type from Joi schema
export type InferType<T extends JoiSchema> = T extends JoiSchema<infer U> ? U : never;

// Helper type for validation function parameters
export interface ValidationFunction<T> {
  (value: unknown, options?: JoiValidationOptions): JoiValidationResult<T>;
}

// Helper type for schema description
export interface SchemaDescription {
  type: string;
  flags?: Record<string, unknown>;
  rules?: Array<{
    name: string;
    args?: Record<string, unknown>;
  }>;
  allow?: unknown[];
  invalid?: unknown[];
  valid?: unknown[];
} 