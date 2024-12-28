import { Domain, DomainUpdate, DomainQueryFilters, DomainAnalysisResult } from '../../types/domain';

export interface DomainService {
  getDomain(id: string): Promise<Domain>;
  listDomains(filters?: DomainQueryFilters): Promise<Domain[]>;
  createDomain(domain: Omit<Domain, 'id'>): Promise<Domain>;
  updateDomain(id: string, update: DomainUpdate): Promise<Domain>;
  deleteDomain(id: string): Promise<void>;
  analyzeDomain(id: string): Promise<DomainAnalysisResult>;
}

export class DomainServiceError extends Error {
  constructor(
    message: string,
    public code: string,
    public details?: unknown
  ) {
    super(message);
    this.name = 'DomainServiceError';
  }
}

export const DOMAIN_ERROR_CODES = {
  NOT_FOUND: 'DOMAIN_NOT_FOUND',
  INVALID_UPDATE: 'INVALID_DOMAIN_UPDATE',
  DEPENDENCY_CYCLE: 'DEPENDENCY_CYCLE',
  VALIDATION_ERROR: 'DOMAIN_VALIDATION_ERROR'
} as const; 