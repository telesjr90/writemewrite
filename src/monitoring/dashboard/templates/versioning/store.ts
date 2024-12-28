import { TemplateVersion } from './types';
import { TemplateDefinition } from '../types';

export interface VersionStore {
  saveVersion(version: TemplateVersion): Promise<void>;
  getVersion(templateId: string, version: string): Promise<TemplateVersion | null>;
  getTemplateAtVersion(templateId: string, version: string): Promise<TemplateDefinition | null>;
  listVersions(templateId: string, filter?: VersionFilter): Promise<TemplateVersion[]>;
  deleteVersion(templateId: string, version: string): Promise<void>;
}

export interface VersionFilter {
  status?: string;
  author?: string;
  createdAfter?: Date;
  createdBefore?: Date;
  isStable?: boolean;
  tags?: string[];
}

// Example in-memory implementation
export class InMemoryVersionStore implements VersionStore {
  private versions: Map<string, TemplateVersion> = new Map();
  private templates: Map<string, TemplateDefinition> = new Map();

  async saveVersion(version: TemplateVersion): Promise<void> {
    const key = this.getVersionKey(version.templateId, version.version);
    this.versions.set(key, version);
  }

  async getVersion(
    templateId: string,
    version: string
  ): Promise<TemplateVersion | null> {
    const key = this.getVersionKey(templateId, version);
    return this.versions.get(key) || null;
  }

  async getTemplateAtVersion(
    templateId: string,
    version: string
  ): Promise<TemplateDefinition | null> {
    return this.templates.get(this.getVersionKey(templateId, version)) || null;
  }

  async listVersions(
    templateId: string,
    filter?: VersionFilter
  ): Promise<TemplateVersion[]> {
    const versions = Array.from(this.versions.values())
      .filter(v => v.templateId === templateId);

    if (filter) {
      return versions.filter(version => {
        if (filter.status && version.state.status !== filter.status) return false;
        if (filter.author && version.metadata.author !== filter.author) return false;
        if (filter.createdAfter && version.metadata.timestamp < filter.createdAfter) return false;
        if (filter.createdBefore && version.metadata.timestamp > filter.createdBefore) return false;
        if (filter.isStable !== undefined && version.state.isStable !== filter.isStable) return false;
        if (filter.tags && !filter.tags.every(tag => version.metadata.tags?.includes(tag))) return false;
        return true;
      });
    }

    return versions;
  }

  async deleteVersion(templateId: string, version: string): Promise<void> {
    const key = this.getVersionKey(templateId, version);
    this.versions.delete(key);
    this.templates.delete(key);
  }

  private getVersionKey(templateId: string, version: string): string {
    return `${templateId}:${version}`;
  }
} 