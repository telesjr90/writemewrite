"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateDomainPattern = exports.validateDomainUpdate = exports.validateDomainCreate = void 0;
exports.validateDomainRelationships = validateDomainRelationships;
const validationMiddlewareFactory_1 = require("./validationMiddlewareFactory");
const domainSchemas_1 = require("../../schemas/validation/domainSchemas");
const errors_1 = require("../../types/validation/errors");
const domain_1 = require("../../types/domain");
exports.validateDomainCreate = validationMiddlewareFactory_1.validationFactory.body(domainSchemas_1.domainSchemas.domain);
exports.validateDomainUpdate = validationMiddlewareFactory_1.validationFactory.body(domainSchemas_1.domainSchemas.domain);
exports.validateDomainPattern = validationMiddlewareFactory_1.validationFactory.body(domainSchemas_1.domainSchemas.pattern);
// Custom validation middleware for domain relationships
function validateDomainRelationships(req, res, next) {
    const { relationships } = req.body;
    try {
        // Check for circular dependencies
        const visited = new Set();
        const recursionStack = new Set();
        function checkCircular(domainId, targetId) {
            if (recursionStack.has(targetId)) {
                return true;
            }
            if (visited.has(targetId)) {
                return false;
            }
            visited.add(targetId);
            recursionStack.add(targetId);
            const domain = relationships.find((r) => r.targetId === targetId);
            if (domain && domain.relationships) {
                for (const rel of domain.relationships) {
                    if (checkCircular(targetId, rel.targetId)) {
                        return true;
                    }
                }
            }
            recursionStack.delete(targetId);
            return false;
        }
        if (relationships?.some((rel) => checkCircular(req.body.id, rel.targetId))) {
            throw new errors_1.ValidationError('Circular dependency detected', {
                code: 'CIRCULAR_DEPENDENCY',
                details: [{
                        path: ['relationships'],
                        message: 'Domain relationships contain circular dependencies',
                        type: 'domain.circular'
                    }]
            });
        }
        // Validate relationship types compatibility
        for (const rel of relationships || []) {
            if (rel.type === domain_1.RelationshipType.DEPENDS && req.body.type === domain_1.DomainType.CORE) {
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
        next();
    }
    catch (error) {
        next(error);
    }
}
