import { Domain, DomainUpdate, DomainQueryFilters, DomainAnalysisResult, DomainMetrics } from '../../types/domain';
import { DomainService, DomainServiceError, DOMAIN_ERROR_CODES } from './domainService';
import { monitoring } from '../monitoring';
import { createDomainSchema, updateDomainSchema, domainQuerySchema } from '../../schemas/validation/domainValidation';

export class DomainServiceImpl implements DomainService {
  private domains: Map<string, Domain> = new Map();

  async getDomain(id: string): Promise<Domain> {
    const domain = this.domains.get(id);
    if (!domain) {
      throw new DomainServiceError(
        `Domain not found: ${id}`,
        DOMAIN_ERROR_CODES.NOT_FOUND
      );
    }
    monitoring.logMetrics('domain.get', 1);
    return domain;
  }

  async listDomains(filters?: DomainQueryFilters): Promise<Domain[]> {
    if (filters) {
      const { error } = domainQuerySchema.validate(filters, {
        abortEarly: false,
        stripUnknown: true
      });

      if (error) {
        throw new DomainServiceError(
          'Invalid query filters',
          DOMAIN_ERROR_CODES.VALIDATION_ERROR,
          error.details
        );
      }
    }

    let domains = Array.from(this.domains.values());
    if (filters) {
      domains = this.applyFilters(domains, filters);
    }

    monitoring.logMetrics('domain.list', 1);
    return domains;
  }

  async createDomain(domain: Omit<Domain, 'id'>): Promise<Domain> {
    const id = this.generateId();
    const newDomain: Domain = {
      ...domain,
      id,
      relationships: domain.relationships || []
    };

    this.validateDomain(newDomain);
    this.domains.set(id, newDomain);

    monitoring.logMetrics('domain.create', 1);
    monitoring.logEvent('domain.created', { id, type: domain.type });

    return newDomain;
  }

  async updateDomain(id: string, update: DomainUpdate): Promise<Domain> {
    const domain = await this.getDomain(id);

    const updatedDomain: Domain = {
      ...domain,
      ...update,
      id // Ensure ID doesn't change
    };

    this.validateDomain(updatedDomain);
    this.domains.set(id, updatedDomain);

    monitoring.logMetrics('domain.update', 1);
    monitoring.logEvent('domain.updated', { id, type: updatedDomain.type });

    return updatedDomain;
  }

  async deleteDomain(id: string): Promise<void> {
    if (!this.domains.has(id)) {
      throw new DomainServiceError(
        `Domain not found: ${id}`,
        DOMAIN_ERROR_CODES.NOT_FOUND
      );
    }

    // Check for dependencies
    const hasDependencies = Array.from(this.domains.values()).some(domain =>
      domain.relationships.some(rel => rel.targetId === id)
    );

    if (hasDependencies) {
      throw new DomainServiceError(
        `Cannot delete domain with dependencies: ${id}`,
        DOMAIN_ERROR_CODES.DEPENDENCY_CYCLE
      );
    }

    this.domains.delete(id);
    monitoring.logMetrics('domain.delete', 1);
    monitoring.logEvent('domain.deleted', { id });
  }

  async analyzeDomain(id: string): Promise<DomainAnalysisResult> {
    const domain = await this.getDomain(id);
    const { dependencies, supporters, conflicts } = this.getRelatedDomains(domain);

    const metrics = this.calculateAnalysisMetrics(domain, dependencies, supporters, conflicts);

    monitoring.logMetrics('domain.analyze', 1);
    return {
      domain,
      dependencies,
      supporters,
      conflicts,
      metrics
    };
  }

  private generateId(): string {
    return `dom_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private validateDomain(domain: Domain, isUpdate = false): void {
    const schema = isUpdate ? updateDomainSchema : createDomainSchema;
    const { error } = schema.validate(domain, { 
      abortEarly: false,
      stripUnknown: true
    });

    if (error) {
      throw new DomainServiceError(
        'Domain validation failed',
        DOMAIN_ERROR_CODES.VALIDATION_ERROR,
        error.details
      );
    }

    // Check for circular dependencies
    if (this.hasCircularDependencies(domain)) {
      throw new DomainServiceError(
        'Circular dependencies detected',
        DOMAIN_ERROR_CODES.DEPENDENCY_CYCLE
      );
    }
  }

  private validateMetrics(metrics: DomainMetrics): boolean {
    return (
      metrics.stability >= 0 &&
      metrics.stability <= 1 &&
      metrics.complexity >= 0 &&
      metrics.complexity <= 1 &&
      metrics.coverage >= 0 &&
      metrics.coverage <= 1
    );
  }

  private hasCircularDependencies(domain: Domain, visited = new Set<string>()): boolean {
    if (visited.has(domain.id)) {
      return true;
    }

    visited.add(domain.id);

    for (const rel of domain.relationships) {
      if (rel.type === 'depends') {
        const targetDomain = this.domains.get(rel.targetId);
        if (targetDomain && this.hasCircularDependencies(targetDomain, new Set(visited))) {
          return true;
        }
      }
    }

    return false;
  }

  private getRelatedDomains(domain: Domain) {
    const dependencies: Domain[] = [];
    const supporters: Domain[] = [];
    const conflicts: Domain[] = [];

    for (const rel of domain.relationships) {
      const relatedDomain = this.domains.get(rel.targetId);
      if (relatedDomain) {
        switch (rel.type) {
          case 'depends':
            dependencies.push(relatedDomain);
            break;
          case 'supports':
            supporters.push(relatedDomain);
            break;
          case 'conflicts':
            conflicts.push(relatedDomain);
            break;
        }
      }
    }

    return { dependencies, supporters, conflicts };
  }

  private calculateAnalysisMetrics(
    domain: Domain,
    dependencies: Domain[],
    supporters: Domain[],
    conflicts: Domain[]
  ) {
    const dependencyComplexity = this.calculateDependencyComplexity(dependencies);
    const supportStrength = this.calculateSupportStrength(supporters);
    const conflictImpact = this.calculateConflictImpact(conflicts);

    const overall = (
      domain.metrics.stability * 0.3 +
      (1 - dependencyComplexity) * 0.3 +
      supportStrength * 0.2 +
      (1 - conflictImpact) * 0.2
    );

    return {
      overall,
      dependencyComplexity,
      supportStrength,
      conflictImpact
    };
  }

  private calculateDependencyComplexity(dependencies: Domain[]): number {
    if (dependencies.length === 0) return 0;
    return dependencies.reduce((sum, dep) => sum + dep.metrics.complexity, 0) / dependencies.length;
  }

  private calculateSupportStrength(supporters: Domain[]): number {
    if (supporters.length === 0) return 0;
    return supporters.reduce((sum, sup) => sum + sup.metrics.stability, 0) / supporters.length;
  }

  private calculateConflictImpact(conflicts: Domain[]): number {
    if (conflicts.length === 0) return 0;
    return conflicts.reduce((sum, con) => sum + con.metrics.complexity, 0) / conflicts.length;
  }

  private applyFilters(domains: Domain[], filters: DomainQueryFilters): Domain[] {
    return domains.filter(domain => {
      if (filters.type && !filters.type.includes(domain.type)) {
        return false;
      }

      if (filters.metrics) {
        const { stability, complexity, coverage } = filters.metrics;
        
        if (stability && !this.isInRange(domain.metrics.stability, stability)) {
          return false;
        }
        if (complexity && !this.isInRange(domain.metrics.complexity, complexity)) {
          return false;
        }
        if (coverage && !this.isInRange(domain.metrics.coverage, coverage)) {
          return false;
        }
      }

      return true;
    });
  }

  private isInRange(value: number, range: { min?: number; max?: number }): boolean {
    if (range.min !== undefined && value < range.min) return false;
    if (range.max !== undefined && value > range.max) return false;
    return true;
  }
} 