import { logger } from '../utils/logger';

export type ErrorSeverity = 'low' | 'medium' | 'high' | 'critical';

export interface ErrorDetails {
  code?: string;
  severity: ErrorSeverity;
  component?: string;
  context?: Record<string, unknown>;
  timestamp: Date;
  userFeedback?: string;
}

export class AnalysisError extends Error {
  readonly details: ErrorDetails;

  constructor(message: string, details: Partial<ErrorDetails> = {}) {
    super(message);
    this.name = 'AnalysisError';
    this.details = {
      severity: details.severity || 'medium',
      timestamp: new Date(),
      ...details
    };
  }
}

export const errorService = {
  logError(error: Error | AnalysisError, context?: Record<string, unknown>) {
    const errorDetails = (error as AnalysisError).details || {
      severity: 'medium',
      timestamp: new Date()
    };

    logger.error('Analysis Error:', {
      message: error.message,
      stack: error.stack,
      ...errorDetails,
      context
    });
  },

  async reportUserFeedback(
    error: AnalysisError,
    feedback: string
  ): Promise<void> {
    error.details.userFeedback = feedback;
    await this.logError(error);
  },

  categorizeError(error: Error): ErrorSeverity {
    if (error.message.includes('network')) return 'high';
    if (error.message.includes('timeout')) return 'medium';
    if (error.message.includes('validation')) return 'low';
    return 'medium';
  }
}; 