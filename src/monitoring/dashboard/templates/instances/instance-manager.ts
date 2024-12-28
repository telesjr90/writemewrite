import { TemplateProcessor } from '../processing/template-processor';
import { TemplateStore } from '../store';
import { InstanceStore } from './store';
import { ValidationError, ProcessingError } from '../errors';
import { 
  TemplateInstance, 
  InstanceCreationOptions,
  InstanceStatus,
  ValidationStatus 
} from './types';

export class InstanceManager {
  private processor: TemplateProcessor;
  private templateStore: TemplateStore;
  private instanceStore: InstanceStore;

  constructor(
    templateStore: TemplateStore,
    instanceStore: InstanceStore
  ) {
    this.processor = new TemplateProcessor();
    this.templateStore = templateStore;
    this.instanceStore = instanceStore;
  }

  async createInstance(
    templateId: string,
    values: Record<string, any>,
    options: InstanceCreationOptions = {},
    userId: string
  ): Promise<TemplateInstance> {
    // Fetch and validate template
    const template = await this.templateStore.getTemplate(templateId);
    if (!template) {
      throw new ValidationError(`Template not found: ${templateId}`);
    }

    // Validate instance name uniqueness if provided
    if (options.name) {
      await this.validateInstanceName(options.name);
    }

    try {
      // Process template with provided values
      const processed = await this.processor.process(template, values, {
        validateOnly: options.validateOnly
      });

      // Create instance object
      const instance: TemplateInstance = {
        id: this.generateInstanceId(template.id),
        templateId: template.id,
        templateVersion: template.version,
        name: options.name || this.generateInstanceName(template, values),
        description: options.description,
        values,
        processed,
        metadata: {
          created: new Date(),
          updated: new Date(),
          createdBy: userId,
          updatedBy: userId,
          tags: options.tags,
          environment: options.environment
        },
        status: this.initializeStatus(processed)
      };

      // Validate complete instance
      await this.validateInstance(instance);

      // Store instance unless dry run
      if (!options.dryRun) {
        await this.instanceStore.saveInstance(instance);
      }

      return instance;

    } catch (error) {
      throw this.wrapError(error, templateId, values);
    }
  }

  private generateInstanceId(templateId: string): string {
    return `${templateId}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  private generateInstanceName(
    template: TemplateDefinition,
    values: Record<string, any>
  ): string {
    // Generate name based on template and key values
    const baseNames = [
      values.name,
      values.serviceName,
      values.environment,
      template.metadata.name
    ];

    const name = baseNames.find(n => n) || 'unnamed-instance';
    return `${name}-${Date.now()}`;
  }

  private async validateInstanceName(name: string): Promise<void> {
    const existing = await this.instanceStore.findInstanceByName(name);
    if (existing) {
      throw new ValidationError(`Instance with name "${name}" already exists`);
    }
  }

  private initializeStatus(processed: ProcessedTemplate): InstanceStatus {
    const validationStatus: ValidationStatus = {
      isValid: true,
      errors: [],
      lastValidated: new Date()
    };

    return {
      state: 'draft',
      validationStatus
    };
  }

  private async validateInstance(instance: TemplateInstance): Promise<void> {
    const errors: string[] = [];

    // Validate required fields
    if (!instance.id) errors.push('Instance ID is required');
    if (!instance.templateId) errors.push('Template ID is required');
    if (!instance.templateVersion) errors.push('Template version is required');
    if (!instance.name) errors.push('Instance name is required');

    // Validate values against template
    const template = await this.templateStore.getTemplate(instance.templateId);
    const valueErrors = await this.validateValues(template, instance.values);
    errors.push(...valueErrors);

    if (errors.length > 0) {
      throw new ValidationError('Instance validation failed', errors);
    }
  }

  private async validateValues(
    template: TemplateDefinition,
    values: Record<string, any>
  ): Promise<string[]> {
    const errors: string[] = [];

    for (const variable of template.variables) {
      const value = values[variable.name];

      // Check required variables
      if (variable.required && value === undefined && variable.default === undefined) {
        errors.push(`Missing required variable: ${variable.name}`);
      }

      // Validate value if present
      if (value !== undefined) {
        try {
          await this.validateValue(value, variable);
        } catch (error) {
          errors.push(`Invalid value for ${variable.name}: ${error.message}`);
        }
      }
    }

    return errors;
  }

  private async validateValue(value: any, variable: TemplateVariable): Promise<void> {
    if (!variable.validation) return;

    const { validation } = variable;

    // Type validation
    if (validation.type && typeof value !== validation.type) {
      throw new Error(`Expected type ${validation.type}, got ${typeof value}`);
    }

    // Pattern validation for strings
    if (validation.pattern && typeof value === 'string') {
      const regex = new RegExp(validation.pattern);
      if (!regex.test(value)) {
        throw new Error(`Value does not match pattern: ${validation.pattern}`);
      }
    }

    // Range validation for numbers
    if (typeof value === 'number') {
      if (validation.min !== undefined && value < validation.min) {
        throw new Error(`Value must be greater than or equal to ${validation.min}`);
      }
      if (validation.max !== undefined && value > validation.max) {
        throw new Error(`Value must be less than or equal to ${validation.max}`);
      }
    }

    // Custom validation
    if (validation.custom) {
      const isValid = await validation.custom(value);
      if (!isValid) {
        throw new Error('Custom validation failed');
      }
    }
  }

  private wrapError(
    error: Error,
    templateId: string,
    values: Record<string, any>
  ): Error {
    if (error instanceof ValidationError || error instanceof ProcessingError) {
      return error;
    }

    return new ProcessingError('Instance creation failed', {
      error,
      templateId,
      values: Object.keys(values)
    });
  }
} 