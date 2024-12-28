import { TemplateDefinition, ProcessedTemplate } from '../types';
import { TemplateVariableProcessor } from './variable-processor';
import { PanelProcessor } from '../panels/processor';
import { TemplateValidator } from '../validation';
import { ProcessingError } from '../errors';

interface ProcessingOptions {
  validateOnly?: boolean;
  dryRun?: boolean;
  preserveMetadata?: boolean;
  context?: Record<string, any>;
}

export class TemplateProcessor {
  private variableProcessor: TemplateVariableProcessor;
  private panelProcessor: PanelProcessor;
  private validator: TemplateValidator;

  constructor() {
    this.variableProcessor = new TemplateVariableProcessor();
    this.panelProcessor = new PanelProcessor();
    this.validator = new TemplateValidator();
  }

  async process(
    template: TemplateDefinition,
    values: Record<string, any>,
    options: ProcessingOptions = {}
  ): Promise<ProcessedTemplate> {
    try {
      // Step 1: Initial validation
      await this.validateTemplate(template);

      // Step 2: Process variables
      const processedVariables = await this.processVariables(template, values, options);

      // Stop here if validateOnly is true
      if (options.validateOnly) {
        return this.createProcessedTemplate(template, processedVariables, [], options);
      }

      // Step 3: Process panels with processed variables
      const processedPanels = await this.processPanels(
        template.panels,
        processedVariables,
        options
      );

      // Step 4: Create processed template
      const processedTemplate = this.createProcessedTemplate(
        template,
        processedVariables,
        processedPanels,
        options
      );

      // Step 5: Final validation
      await this.validateProcessedTemplate(processedTemplate);

      return processedTemplate;

    } catch (error) {
      throw this.wrapError(error, template, values);
    }
  }

  private async validateTemplate(template: TemplateDefinition): Promise<void> {
    const validationResult = await this.validator.validateTemplate(template);
    if (!validationResult.isValid) {
      throw new ProcessingError('Template validation failed', {
        errors: validationResult.errors,
        stage: 'initial-validation'
      });
    }
  }

  private async processVariables(
    template: TemplateDefinition,
    values: Record<string, any>,
    options: ProcessingOptions
  ): Promise<Record<string, any>> {
    try {
      const processedVariables = await this.variableProcessor.process(
        template,
        {
          ...values,
          ...options.context
        }
      );

      // Validate processed variables
      await this.validator.validateProcessedVariables(
        template.variables,
        processedVariables
      );

      return processedVariables;

    } catch (error) {
      throw new ProcessingError('Variable processing failed', {
        error,
        stage: 'variable-processing'
      });
    }
  }

  private async processPanels(
    panels: TemplateDefinition['panels'],
    variables: Record<string, any>,
    options: ProcessingOptions
  ): Promise<ProcessedTemplate['panels']> {
    try {
      const processedPanels = await Promise.all(
        panels.map(panel =>
          this.panelProcessor.processPanel(panel, variables)
        )
      );

      // Handle panel layout and positioning
      return this.layoutPanels(processedPanels);

    } catch (error) {
      throw new ProcessingError('Panel processing failed', {
        error,
        stage: 'panel-processing'
      });
    }
  }

  private layoutPanels(panels: ProcessedTemplate['panels']): ProcessedTemplate['panels'] {
    // Sort panels by their grid position
    return panels.sort((a, b) => {
      if (!a.gridPos || !b.gridPos) return 0;
      if (a.gridPos.y === b.gridPos.y) {
        return a.gridPos.x - b.gridPos.x;
      }
      return a.gridPos.y - b.gridPos.y;
    });
  }

  private createProcessedTemplate(
    template: TemplateDefinition,
    variables: Record<string, any>,
    panels: ProcessedTemplate['panels'],
    options: ProcessingOptions
  ): ProcessedTemplate {
    return {
      id: template.id,
      version: template.version,
      metadata: options.preserveMetadata 
        ? template.metadata 
        : {
            ...template.metadata,
            processed: new Date(),
            originalId: template.id
          },
      variables,
      panels,
      layout: template.layout,
      config: this.processTemplateConfig(template.config, variables)
    };
  }

  private processTemplateConfig(
    config: Record<string, any> = {},
    variables: Record<string, any>
  ): Record<string, any> {
    return Object.entries(config).reduce((processed, [key, value]) => {
      processed[key] = this.processConfigValue(value, variables);
      return processed;
    }, {} as Record<string, any>);
  }

  private processConfigValue(
    value: any,
    variables: Record<string, any>
  ): any {
    if (Array.isArray(value)) {
      return value.map(item => this.processConfigValue(item, variables));
    }

    if (typeof value === 'object' && value !== null) {
      return this.processTemplateConfig(value, variables);
    }

    if (typeof value === 'string') {
      return this.interpolateString(value, variables);
    }

    return value;
  }

  private interpolateString(
    text: string,
    variables: Record<string, any>
  ): string {
    return text.replace(/\${([^}]+)}/g, (_, path) => {
      const value = path.split('.').reduce((obj, key) => obj?.[key], variables);
      return value !== undefined ? String(value) : '';
    });
  }

  private async validateProcessedTemplate(
    processed: ProcessedTemplate
  ): Promise<void> {
    const validationResult = await this.validator.validateProcessedTemplate(processed);
    if (!validationResult.isValid) {
      throw new ProcessingError('Processed template validation failed', {
        errors: validationResult.errors,
        stage: 'final-validation'
      });
    }
  }

  private wrapError(
    error: Error,
    template: TemplateDefinition,
    values: Record<string, any>
  ): Error {
    if (error instanceof ProcessingError) {
      return error;
    }

    return new ProcessingError('Template processing failed', {
      error,
      template: {
        id: template.id,
        version: template.version
      },
      variables: Object.keys(values)
    });
  }
} 