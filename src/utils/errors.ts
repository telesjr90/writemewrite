export class CustomError extends Error {
    constructor(message: string) {
        super(message);
        this.name = this.constructor.name;
        Error.captureStackTrace(this, this.constructor);
    }
}

export class ValidationError extends CustomError {
    constructor(message: string) {
        super(`Validation Error: ${message}`);
    }
}

export class SecurityError extends CustomError {
    constructor(message: string) {
        super(`Security Error: ${message}`);
    }
}

export class RateLimitError extends CustomError {
    constructor(message: string) {
        super(`Rate Limit Error: ${message}`);
    }
}

export class APIError extends CustomError {
    constructor(message: string, public originalError?: unknown) {
        super(`API Error: ${message}`);
    }
}

export class DialogflowError extends CustomError {
    constructor(message: string) {
        super(`Dialogflow Error: ${message}`);
    }
}

export class FeedbackAnalysisError extends CustomError {
    constructor(message: string) {
        super(`Feedback Analysis Error: ${message}`);
    }
} 