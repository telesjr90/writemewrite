import { Request, Response, NextFunction } from 'express';
import { validationFactory } from './validationMiddlewareFactory';
import { domainSchemas } from '../../schemas/validation/domainSchemas';
import { ValidationError } from '../../types/validation/errors';
import { DomainType, RelationshipType } from '../../types/domain';

export const validateDomainCreate = validationFactory.body(domainSchemas.domain);
export const validateDomainUpdate = validationFactory.body(domainSchemas.domain);
export const validateDomainPattern = validationFactory.body(domainSchemas.pattern);

// Custom validation middleware for domain relationships
export function validateDomainRelationships(req: Request, res: Response, next: NextFunction): void {
  const { relationships } = req.body;

  try {
    // Check for circular dependencies
    const visited = new Set<string>();
    const recursionStack = new Set<string>();

    function checkCircular(domainId: string, targetId: string): boolean {
      if (recursionStack.has(targetId)) {
        return true;
      }

      if (visited.has(targetId)) {
        return false;
      }

      visited.add(targetId);
      recursionStack.add(targetId);

      const domain = relationships.find((r: any) => r.targetId === targetId);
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

    if (relationships?.some((rel: any) => checkCircular(req.body.id, rel.targetId))) {
      throw new ValidationError('Circular dependency detected', {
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
      if (rel.type === RelationshipType.DEPENDS && req.body.type === DomainType.CORE) {
        throw new ValidationError('Invalid relationship type', {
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
  } catch (error) {
    next(error);
  }
} 