import { TemplateInstance, InstanceStatus } from './types';
import { TemplateDefinition } from '../types';
import { ValidationError, UpdateError } from '../errors';

export interface UpdateOptions {
  validateOnly?: boolean;
  dryRun?: boolean;
  force?: boolean;
  preserveState?: boolean;
  comment?: string;
}

export interface InstanceUpdate {
  values?: Record<string, any>;
  name?: string;
  description?: string;
  metadata?: Partial<TemplateInstance['metadata']>;
}

export interface UpdateResult {
  instance: TemplateInstance;
  changes: InstanceChanges;
  validation: UpdateValidation;
}

interface InstanceChanges {
  valueChanges: ValueChange[];
  metadataChanges: MetadataChange[];
  configChanges: ConfigChange[];
}

interface ValueChange {
  field: string;
  oldValue: any;
  newValue: any;
}

interface MetadataChange {
  field: string;
  oldValue: any;
  newValue: any;
}

interface ConfigChange {
  path: string[];
  oldValue: any;
  newValue: any;
}

interface UpdateValidation {
  isValid: boolean;
  errors: string[];
  warnings: string[];
}

export class InstanceUpdateManager {
  constructor(
    private instanceManager: InstanceManager,
    private templateStore: TemplateStore,
    private instanceStore: InstanceStore
  ) {}

  async updateInstance(
    instanceId: string,
    updates: InstanceUpdate,
    options: UpdateOptions = {},
    userId: string
  ): Promise<UpdateResult> {
    // Fetch current instance
    const currentInstance = await this.instanceStore.getInstance(instanceId);
    if (!currentInstance) {
      throw new ValidationError(`Instance not found: ${instanceId}`);
    }

    // Fetch template
    const template = await this.templateStore.getTemplate(currentInstance.templateId);
    if (!template) {
      throw new ValidationError(`Template not found: ${currentInstance.templateId}`);
    }

    try {
      // Validate updates
      const validation = await this.validateUpdates(currentInstance, updates, template);
      if (!validation.isValid && !options.force) {
        throw new UpdateError('Update validation failed', validation.errors);
      }

      // Calculate changes
      const changes = this.calculateChanges(currentInstance, updates);

      // Create updated instance
      const updatedInstance = await this.createUpdatedInstance(
        currentInstance,
        updates,
        changes,
        template,
        options,
        userId
      );

      // Store update if not dry run
      if (!options.dryRun) {
        await this.storeUpdate(updatedInstance, changes, options);
      }

      return {
        instance: updatedInstance,
        changes,
        validation
      };

    } catch (error) {
      throw this.wrapError(error, instanceId, updates);
    }
  }

  private async validateUpdates(
    instance: TemplateInstance,
    updates: InstanceUpdate,
    template: TemplateDefinition
  ): Promise<UpdateValidation> {
    const errors: string[] = [];
    const warnings: string[] = [];

    // Validate values if present
    if (updates.values) {
      const mergedValues = { ...instance.values, ...updates.values };
      const valueErrors = await this.validateValues(template, mergedValues);
      errors.push(...valueErrors);
    }

    // Validate name if present
    if (updates.name && updates.name !== instance.name) {
      try {
        await this.validateInstanceName(updates.name);
      } catch (error) {
        errors.push(error.message);
      }
    }

    // Check for breaking changes
    const breakingChanges = this.detectBreakingChanges(instance, updates);
    warnings.push(...breakingChanges);

    return {
      isValid: errors.length === 0,
      errors,
      warnings
    };
  }

  private calculateChanges(
    instance: TemplateInstance,
    updates: InstanceUpdate
  ): InstanceChanges {
    const changes: InstanceChanges = {
      valueChanges: [],
      metadataChanges: [],
      configChanges: []
    };

    // Track value changes
    if (updates.values) {
      for (const [key, value] of Object.entries(updates.values)) {
        if (!this.isEqual(instance.values[key], value)) {
          changes.valueChanges.push({
            field: key,
            oldValue: instance.values[key],
            newValue: value
          });
        }
      }
    }

    // Track metadata changes
    if (updates.metadata) {
      for (const [key, value] of Object.entries(updates.metadata)) {
        if (!this.isEqual(instance.metadata[key], value)) {
          changes.metadataChanges.push({
            field: key,
            oldValue: instance.metadata[key],
            newValue: value
          });
        }
      }
    }

    return changes;
  }

  private async createUpdatedInstance(
    currentInstance: TemplateInstance,
    updates: InstanceUpdate,
    changes: InstanceChanges,
    template: TemplateDefinition,
    options: UpdateOptions,
    userId: string
  ): Promise<TemplateInstance> {
    // Create new version of the instance
    const updatedInstance: TemplateInstance = {
      ...currentInstance,
      values: {
        ...currentInstance.values,
        ...updates.values
      },
      metadata: {
        ...currentInstance.metadata,
        ...updates.metadata,
        updated: new Date(),
        updatedBy: userId
      },
      status: this.updateInstanceStatus(currentInstance.status, changes)
    };

    // Process template with updated values
    if (updates.values || !options.preserveState) {
      updatedInstance.processed = await this.instanceManager.processor.process(
        template,
        updatedInstance.values
      );
    }

    return updatedInstance;
  }

  private updateInstanceStatus(
    currentStatus: InstanceStatus,
    changes: InstanceChanges
  ): InstanceStatus {
    return {
      ...currentStatus,
      state: changes.valueChanges.length > 0 ? 'draft' : currentStatus.state,
      lastSync: new Date(),
      validationStatus: {
        isValid: true,
        errors: [],
        lastValidated: new Date()
      }
    };
  }

  private async storeUpdate(
    instance: TemplateInstance,
    changes: InstanceChanges,
    options: UpdateOptions
  ): Promise<void> {
    // Store the updated instance
    await this.instanceStore.saveInstance(instance);

    // Store update history if tracking is enabled
    if (this.instanceStore.trackHistory) {
      await this.instanceStore.saveHistory({
        instanceId: instance.id,
        timestamp: new Date(),
        changes,
        comment: options.comment
      });
    }
  }

  private detectBreakingChanges(
    instance: TemplateInstance,
    updates: InstanceUpdate
  ): string[] {
    const warnings: string[] = [];

    // Check for changes that might affect dependent systems
    if (updates.values) {
      for (const [key, value] of Object.entries(updates.values)) {
        if (this.isBreakingChange(key, instance.values[key], value)) {
          warnings.push(`Breaking change detected in ${key}`);
        }
      }
    }

    return warnings;
  }

  private isBreakingChange(key: string, oldValue: any, newValue: any): boolean {
    // Add logic to detect breaking changes based on your requirements
    // Example: Check for type changes, significant value changes, etc.
    if (typeof oldValue !== typeof newValue) return true;
    if (Array.isArray(oldValue) !== Array.isArray(newValue)) return true;
    return false;
  }

  private isEqual(a: any, b: any): boolean {
    return JSON.stringify(a) === JSON.stringify(b);
  }

  private wrapError(error: Error, instanceId: string, updates: InstanceUpdate): Error {
    if (error instanceof ValidationError || error instanceof UpdateError) {
      return error;
    }

    return new UpdateError('Instance update failed', {
      error,
      instanceId,
      updates: Object.keys(updates)
    });
  }
} 