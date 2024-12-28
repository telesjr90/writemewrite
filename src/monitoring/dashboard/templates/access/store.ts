import { 
  TemplatePermission,
  AccessRequest 
} from './types';

export interface AccessControlStore {
  // Permission operations
  savePermission(permission: TemplatePermission): Promise<void>;
  getPermission(templateId: string, subjectId: string): Promise<TemplatePermission | null>;
  getPermissionsBySubject(
    subjectType: string,
    subjectId: string
  ): Promise<TemplatePermission[]>;
  deletePermission(id: string): Promise<void>;

  // Access request operations
  saveAccessRequest(request: AccessRequest): Promise<void>;
  getAccessRequest(id: string): Promise<AccessRequest | null>;
  listAccessRequests(filter?: AccessRequestFilter): Promise<AccessRequest[]>;
  updateAccessRequest(request: AccessRequest): Promise<void>;
}

export interface AccessRequestFilter {
  templateId?: string;
  userId?: string;
  status?: string;
  requestedAfter?: Date;
  requestedBefore?: Date;
}

// Example in-memory implementation
export class InMemoryAccessControlStore implements AccessControlStore {
  private permissions: Map<string, TemplatePermission> = new Map();
  private requests: Map<string, AccessRequest> = new Map();

  async savePermission(permission: TemplatePermission): Promise<void> {
    this.permissions.set(permission.id, permission);
  }

  async getPermission(
    templateId: string,
    subjectId: string
  ): Promise<TemplatePermission | null> {
    return Array.from(this.permissions.values())
      .find(p => p.templateId === templateId && p.subjectId === subjectId) || null;
  }

  async getPermissionsBySubject(
    subjectType: string,
    subjectId: string
  ): Promise<TemplatePermission[]> {
    return Array.from(this.permissions.values())
      .filter(p => p.subjectType === subjectType && p.subjectId === subjectId);
  }

  async deletePermission(id: string): Promise<void> {
    this.permissions.delete(id);
  }

  async saveAccessRequest(request: AccessRequest): Promise<void> {
    this.requests.set(request.id, request);
  }

  async getAccessRequest(id: string): Promise<AccessRequest | null> {
    return this.requests.get(id) || null;
  }

  async listAccessRequests(
    filter?: AccessRequestFilter
  ): Promise<AccessRequest[]> {
    let requests = Array.from(this.requests.values());

    if (filter) {
      requests = requests.filter(request => {
        if (filter.templateId && request.templateId !== filter.templateId) return false;
        if (filter.userId && request.userId !== filter.userId) return false;
        if (filter.status && request.status !== filter.status) return false;
        if (filter.requestedAfter && request.metadata.requestedAt < filter.requestedAfter) return false;
        if (filter.requestedBefore && request.metadata.requestedAt > filter.requestedBefore) return false;
        return true;
      });
    }

    return requests;
  }

  async updateAccessRequest(request: AccessRequest): Promise<void> {
    this.requests.set(request.id, request);
  }
} 