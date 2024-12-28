import { SharedDashboard } from './types';

export interface SharingStore {
  saveSharedDashboard(dashboard: SharedDashboard): Promise<void>;
  getSharedDashboard(id: string): Promise<SharedDashboard | null>;
  listSharedDashboards(filter?: ShareFilter): Promise<SharedDashboard[]>;
  deleteSharedDashboard(id: string): Promise<void>;
}

export interface ShareFilter {
  originalId?: string;
  type?: string;
  status?: string;
  creator?: string;
  createdAfter?: Date;
  createdBefore?: Date;
  expiresAfter?: Date;
  expiresBefore?: Date;
}

// Example in-memory implementation
export class InMemorySharingStore implements SharingStore {
  private shares: Map<string, SharedDashboard> = new Map();

  async saveSharedDashboard(dashboard: SharedDashboard): Promise<void> {
    this.shares.set(dashboard.id, dashboard);
  }

  async getSharedDashboard(id: string): Promise<SharedDashboard | null> {
    return this.shares.get(id) || null;
  }

  async listSharedDashboards(filter?: ShareFilter): Promise<SharedDashboard[]> {
    let shares = Array.from(this.shares.values());

    if (filter) {
      shares = shares.filter(share => {
        if (filter.originalId && share.originalId !== filter.originalId) return false;
        if (filter.type && share.type !== filter.type) return false;
        if (filter.status && share.status !== filter.status) return false;
        if (filter.createdAfter && share.created < filter.createdAfter) return false;
        if (filter.createdBefore && share.created > filter.createdBefore) return false;
        if (filter.expiresAfter && share.expires && share.expires < filter.expiresAfter) return false;
        if (filter.expiresBefore && share.expires && share.expires > filter.expiresBefore) return false;
        return true;
      });
    }

    return shares;
  }

  async deleteSharedDashboard(id: string): Promise<void> {
    this.shares.delete(id);
  }
} 