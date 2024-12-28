"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FeedbackAnalysisError = exports.DialogflowError = exports.APIError = exports.RateLimitError = exports.SecurityError = exports.ValidationError = exports.CustomError = void 0;
class CustomError extends Error {
    constructor(message) {
        super(message);
        this.name = this.constructor.name;
        Error.captureStackTrace(this, this.constructor);
    }
}
exports.CustomError = CustomError;
class ValidationError extends CustomError {
    constructor(message) {
        super(`Validation Error: ${message}`);
    }
}
exports.ValidationError = ValidationError;
class SecurityError extends CustomError {
    constructor(message) {
        super(`Security Error: ${message}`);
    }
}
exports.SecurityError = SecurityError;
class RateLimitError extends CustomError {
    constructor(message) {
        super(`Rate Limit Error: ${message}`);
    }
}
exports.RateLimitError = RateLimitError;
class APIError extends CustomError {
    constructor(message, originalError) {
        super(`API Error: ${message}`);
        this.originalError = originalError;
    }
}
exports.APIError = APIError;
class DialogflowError extends CustomError {
    constructor(message) {
        super(`Dialogflow Error: ${message}`);
    }
}
exports.DialogflowError = DialogflowError;
class FeedbackAnalysisError extends CustomError {
    constructor(message) {
        super(`Feedback Analysis Error: ${message}`);
    }
}
exports.FeedbackAnalysisError = FeedbackAnalysisError;
