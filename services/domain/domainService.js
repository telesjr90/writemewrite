"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DOMAIN_ERROR_CODES = exports.DomainServiceError = void 0;
class DomainServiceError extends Error {
    constructor(message, code, details) {
        super(message);
        this.code = code;
        this.details = details;
        this.name = 'DomainServiceError';
    }
}
exports.DomainServiceError = DomainServiceError;
exports.DOMAIN_ERROR_CODES = {
    NOT_FOUND: 'DOMAIN_NOT_FOUND',
    INVALID_UPDATE: 'INVALID_DOMAIN_UPDATE',
    DEPENDENCY_CYCLE: 'DEPENDENCY_CYCLE',
    VALIDATION_ERROR: 'DOMAIN_VALIDATION_ERROR'
};
