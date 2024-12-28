"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DomainServiceImpl = void 0;
const domainService_1 = require("./domainService");
const monitoring_1 = require("../monitoring");
const domainValidation_1 = require("../../schemas/validation/domainValidation");
class DomainServiceImpl {
    constructor() {
        this.domains = new Map();
    }
    async getDomain(id) {
        const domain = this.domains.get(id);
        if (!domain) {
            throw new domainService_1.DomainServiceError(`Domain not found: ${id}`, domainService_1.DOMAIN_ERROR_CODES.NOT_FOUND);
        }
        monitoring_1.monitoring.logMetrics('domain.get', 1);
        return domain;
    }
    async listDomains(filters) {
        if (filters) {
            const { error } = domainValidation_1.domainQuerySchema.validate(filters, {
                abortEarly: false,
                stripUnknown: true
            });
            if (error) {
                throw new domainService_1.DomainServiceError('Invalid query filters', domainService_1.DOMAIN_ERROR_CODES.VALIDATION_ERROR, error.details);
            }
        }
        let domains = Array.from(this.domains.values());
        if (filters) {
            domains = this.applyFilters(domains, filters);
        }
        monitoring_1.monitoring.logMetrics('domain.list', 1);
        return domains;
    }
    async createDomain(domain) {
        const id = this.generateId();
        const newDomain = {
            ...domain,
            id,
            relationships: domain.relationships || []
        };
        this.validateDomain(newDomain);
        this.domains.set(id, newDomain);
        monitoring_1.monitoring.logMetrics('domain.create', 1);
        monitoring_1.monitoring.logEvent('domain.created', { id, type: domain.type });
        return newDomain;
    }
    async updateDomain(id, update) {
        const domain = await this.getDomain(id);
        const updatedDomain = {
            ...domain,
            ...update,
            id // Ensure ID doesn't change
        };
        this.validateDomain(updatedDomain);
        this.domains.set(id, updatedDomain);
        monitoring_1.monitoring.logMetrics('domain.update', 1);
        monitoring_1.monitoring.logEvent('domain.updated', { id, type: updatedDomain.type });
        return updatedDomain;
    }
    async deleteDomain(id) {
        if (!this.domains.has(id)) {
            throw new domainService_1.DomainServiceError(`Domain not found: ${id}`, domainService_1.DOMAIN_ERROR_CODES.NOT_FOUND);
        }
        // Check for dependencies
        const hasDependencies = Array.from(this.domains.values()).some(domain => domain.relationships.some(rel => rel.targetId === id));
        if (hasDependencies) {
            throw new domainService_1.DomainServiceError(`Cannot delete domain with dependencies: ${id}`, domainService_1.DOMAIN_ERROR_CODES.DEPENDENCY_CYCLE);
        }
        this.domains.delete(id);
        monitoring_1.monitoring.logMetrics('domain.delete', 1);
        monitoring_1.monitoring.logEvent('domain.deleted', { id });
    }
    async analyzeDomain(id) {
        const domain = await this.getDomain(id);
        const { dependencies, supporters, conflicts } = this.getRelatedDomains(domain);
        const metrics = this.calculateAnalysisMetrics(domain, dependencies, supporters, conflicts);
        monitoring_1.monitoring.logMetrics('domain.analyze', 1);
        return {
            domain,
            dependencies,
            supporters,
            conflicts,
            metrics
        };
    }
    generateId() {
        return `dom_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }
    validateDomain(domain, isUpdate = false) {
        const schema = isUpdate ? domainValidation_1.updateDomainSchema : domainValidation_1.createDomainSchema;
        const { error } = schema.validate(domain, {
            abortEarly: false,
            stripUnknown: true
        });
        if (error) {
            throw new domainService_1.DomainServiceError('Domain validation failed', domainService_1.DOMAIN_ERROR_CODES.VALIDATION_ERROR, error.details);
        }
        // Check for circular dependencies
        if (this.hasCircularDependencies(domain)) {
            throw new domainService_1.DomainServiceError('Circular dependencies detected', domainService_1.DOMAIN_ERROR_CODES.DEPENDENCY_CYCLE);
        }
    }
    validateMetrics(metrics) {
        return (metrics.stability >= 0 &&
            metrics.stability <= 1 &&
            metrics.complexity >= 0 &&
            metrics.complexity <= 1 &&
            metrics.coverage >= 0 &&
            metrics.coverage <= 1);
    }
    hasCircularDependencies(domain, visited = new Set()) {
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
    getRelatedDomains(domain) {
        const dependencies = [];
        const supporters = [];
        const conflicts = [];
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
    calculateAnalysisMetrics(domain, dependencies, supporters, conflicts) {
        const dependencyComplexity = this.calculateDependencyComplexity(dependencies);
        const supportStrength = this.calculateSupportStrength(supporters);
        const conflictImpact = this.calculateConflictImpact(conflicts);
        const overall = (domain.metrics.stability * 0.3 +
            (1 - dependencyComplexity) * 0.3 +
            supportStrength * 0.2 +
            (1 - conflictImpact) * 0.2);
        return {
            overall,
            dependencyComplexity,
            supportStrength,
            conflictImpact
        };
    }
    calculateDependencyComplexity(dependencies) {
        if (dependencies.length === 0)
            return 0;
        return dependencies.reduce((sum, dep) => sum + dep.metrics.complexity, 0) / dependencies.length;
    }
    calculateSupportStrength(supporters) {
        if (supporters.length === 0)
            return 0;
        return supporters.reduce((sum, sup) => sum + sup.metrics.stability, 0) / supporters.length;
    }
    calculateConflictImpact(conflicts) {
        if (conflicts.length === 0)
            return 0;
        return conflicts.reduce((sum, con) => sum + con.metrics.complexity, 0) / conflicts.length;
    }
    applyFilters(domains, filters) {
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
    isInRange(value, range) {
        if (range.min !== undefined && value < range.min)
            return false;
        if (range.max !== undefined && value > range.max)
            return false;
        return true;
    }
}
exports.DomainServiceImpl = DomainServiceImpl;
