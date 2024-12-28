import { Domain, DomainType, RelationshipType, DomainRelationship } from '../../types/domain';
import { ValidationError } from '../../types/validation/errors';

export class DomainValidationService {
  validateDomain(domain: Domain): void {
    this.validateMetrics(domain);
    this.validateRelationships(domain);
    this.validateDomainType(domain);
  }

  private validateMetrics(domain: Domain): void {
    const { stability, complexity, coverage } = domain.metrics;

    if (stability < 0 || stability > 1) {
      throw new ValidationError('Invalid stability metric', {
        code: 'INVALID_METRICS',
        details: [{
          path: ['metrics', 'stability'],
          message: 'Stability must be between 0 and 1',
          type: 'metrics.range'
        }]
      });
    }

    if (complexity < 0 || complexity > 1) {
      throw new ValidationError('Invalid complexity metric', {
        code: 'INVALID_METRICS',
        details: [{
          path: ['metrics', 'complexity'],
          message: 'Complexity must be between 0 and 1',
          type: 'metrics.range'
        }]
      });
    }

    if (coverage < 0 || coverage > 1) {
      throw new ValidationError('Invalid coverage metric', {
        code: 'INVALID_METRICS',
        details: [{
          path: ['metrics', 'coverage'],
          message: 'Coverage must be between 0 and 1',
          type: 'metrics.range'
        }]
      });
    }
  }

  private validateRelationships(domain: Domain): void {
    const visited = new Set<string>();
    const recursionStack = new Set<string>();

    const checkCircular = (currentId: string, targetId: string): boolean => {
      if (recursionStack.has(targetId)) return true;
      if (visited.has(targetId)) return false;

      visited.add(targetId);
      recursionStack.add(targetId);

      const relationship = domain.relationships.find(r => r.targetId === targetId);
      if (relationship) {
        if (checkCircular(targetId, relationship.targetId)) return true;
      }

      recursionStack.delete(targetId);
      return false;
    };

    for (const relationship of domain.relationships) {
      this.validateRelationshipType(domain.type, relationship);
      if (checkCircular(domain.id, relationship.targetId)) {
        throw new ValidationError('Circular dependency detected', {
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

  private validateRelationshipType(domainType: DomainType, relationship: DomainRelationship): void {
    if (domainType === DomainType.CORE && relationship.type === RelationshipType.DEPENDS) {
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

  private validateDomainType(domain: Domain): void {
    if (domain.type === DomainType.CORE && domain.relationships.length > 0) {
      const dependencyCount = domain.relationships.filter(
        r => r.type === RelationshipType.DEPENDS
      ).length;

      if (dependencyCount > 0) {
        throw new ValidationError('Invalid domain type configuration', {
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