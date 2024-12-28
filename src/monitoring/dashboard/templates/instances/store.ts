import { TemplateInstance } from './types';

export interface InstanceStore {
  saveInstance(instance: TemplateInstance): Promise<void>;
  getInstance(id: string): Promise<TemplateInstance | null>;
  findInstanceByName(name: string): Promise<TemplateInstance | null>;
  listInstances(filter?: InstanceFilter): Promise<TemplateInstance[]>;
  deleteInstance(id: string): Promise<void>;
}

export interface InstanceFilter {
  templateId?: string;
  environment?: string;
  tags?: string[];
  status?: string;
  createdBy?: string;
  createdAfter?: Date;
  createdBefore?: Date;
}

// Example in-memory implementation
export class InMemoryInstanceStore implements InstanceStore {
  private instances: Map<string, TemplateInstance> = new Map();

  async saveInstance(instance: TemplateInstance): Promise<void> {
    this.instances.set(instance.id, instance);
  }

  async getInstance(id: string): Promise<TemplateInstance | null> {
    return this.instances.get(id) || null;
  }

  async findInstanceByName(name: string): Promise<TemplateInstance | null> {
    return Array.from(this.instances.values())
      .find(instance => instance.name === name) || null;
  }

  async listInstances(filter?: InstanceFilter): Promise<TemplateInstance[]> {
    let instances = Array.from(this.instances.values());

    if (filter) {
      instances = instances.filter(instance => {
        if (filter.templateId && instance.templateId !== filter.templateId) return false;
        if (filter.environment && instance.metadata.environment !== filter.environment) return false;
        if (filter.tags && !filter.tags.every(tag => instance.metadata.tags?.includes(tag))) return false;
        if (filter.status && instance.status.state !== filter.status) return false;
        if (filter.createdBy && instance.metadata.createdBy !== filter.createdBy) return false;
        if (filter.createdAfter && instance.metadata.created < filter.createdAfter) return false;
        if (filter.createdBefore && instance.metadata.created > filter.createdBefore) return false;
        return true;
      });
    }

    return instances;
  }

  async deleteInstance(id: string): Promise<void> {
    this.instances.delete(id);
  }
} 