"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DomainValidationService = void 0;
const domain_1 = require("../../types/domain");
const errors_1 = require("../../types/validation/errors");
class DomainValidationService {
    validateDomain(domain) {
        this.validateMetrics(domain);
        this.validateRelationships(domain);
        this.validateDomainType(domain);
    }
    validateMetrics(domain) {
        const { stability, complexity, coverage } = domain.metrics;
        if (stability < 0 || stability > 1) {
            throw new errors_1.ValidationError('Invalid stability metric', {
                code: 'INVALID_METRICS',
                details: [{
                        path: ['metrics', 'stability'],
                        message: 'Stability must be between 0 and 1',
                        type: 'metrics.range'
                    }]
            });
        }
        if (complexity < 0 || complexity > 1) {
            throw new errors_1.ValidationError('Invalid complexity metric', {
                code: 'INVALID_METRICS',
                details: [{
                        path: ['metrics', 'complexity'],
                        message: 'Complexity must be between 0 and 1',
                        type: 'metrics.range'
                    }]
            });
        }
        if (coverage < 0 || coverage > 1) {
            throw new errors_1.ValidationError('Invalid coverage metric', {
                code: 'INVALID_METRICS',
                details: [{
                        path: ['metrics', 'coverage'],
                        message: 'Coverage must be between 0 and 1',
                        type: 'metrics.range'
                    }]
            });
        }
    }
    validateRelationships(domain) {
        const visited = new Set();
        const recursionStack = new Set();
        const checkCircular = (currentId, targetId) => {
            if (recursionStack.has(targetId))
                return true;
            if (visited.has(targetId))
                return false;
            visited.add(targetId);
            recursionStack.add(targetId);
            const relationship = domain.relationships.find(r => r.targetId === targetId);
            if (relationship) {
                if (checkCircular(targetId, relationship.targetId))
                    return true;
            }
            recursionStack.delete(targetId);
            return false;
        };
        for (const relationship of domain.relationships) {
            this.validateRelationshipType(domain.type, relationship);
            if (checkCircular(domain.id, relationship.targetId)) {
                throw new errors_1.ValidationError('Circular dependency detected', {
                    code: 'CIRCULAR_DEPENDENCY',
                    details: [{
                            path: ['relationships'],
                            message: 'Domain relationships contain circular dependencies',
                            type: 'domain.circular'
                        }]
                });
            }
        }
    }
    validateRelationshipType(domainType, relationship) {
        if (domainType === domain_1.DomainType.CORE && relationship.type === domain_1.RelationshipType.DEPENDS) {
            throw new errors_1.ValidationError('Invalid relationship type', {
                code: 'INVALID_RELATIONSHIP',
                details: [{
                        path: ['relationships', 'type'],
                        message: 'Core domains cannot have dependency relationships',
                        type: 'domain.relationship.invalid'
                    }]
            });
        }
    }
    validateDomainType(domain) {
        if (domain.type === domain_1.DomainType.CORE && domain.relationships.length > 0) {
            const dependencyCount = domain.relationships.filter(r => r.type === domain_1.RelationshipType.DEPENDS).length;
            if (dependencyCount > 0) {
                throw new errors_1.ValidationError('Invalid domain type configuration', {
                    code: 'INVALID_DOMAIN',
                    details: [{
                            path: ['type'],
                            message: 'Core domains cannot have dependencies',
                            type: 'domain.type.invalid'
                        }]
                });
            }
        }
    }
}
exports.DomainValidationService = DomainValidationService;
