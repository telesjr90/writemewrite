"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.errorService = exports.AnalysisError = void 0;
const logger_1 = require("../utils/logger");
class AnalysisError extends Error {
    constructor(message, details = {}) {
        super(message);
        this.name = 'AnalysisError';
        this.details = {
            severity: details.severity || 'medium',
            timestamp: new Date(),
            ...details
        };
    }
}
exports.AnalysisError = AnalysisError;
exports.errorService = {
    logError(error, context) {
        const errorDetails = error.details || {
            severity: 'medium',
            timestamp: new Date()
        };
        logger_1.logger.error('Analysis Error:', {
            message: error.message,
            stack: error.stack,
            ...errorDetails,
            context
        });
    },
    async reportUserFeedback(error, feedback) {
        error.details.userFeedback = feedback;
        await this.logError(error);
    },
    categorizeError(error) {
        if (error.message.includes('network'))
            return 'high';
        if (error.message.includes('timeout'))
            return 'medium';
        if (error.message.includes('validation'))
            return 'low';
        return 'medium';
    }
};
