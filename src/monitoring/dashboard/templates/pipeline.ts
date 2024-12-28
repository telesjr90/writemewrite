import { VariableProcessor } from './processing';
import { TemplatePanelProcessor } from './panels';
import { TemplateValidator } from './validation';
import { TemplateStore } from './store';
import { DashboardService } from '../services/dashboard';

interface ProcessingOptions {
  validateOnly?: boolean;
  dryRun?: boolean;
  preserveState?: boolean;
}

export class TemplateProcessingPipeline {
  private variableProcessor: VariableProcessor;
  private panelProcessor: TemplatePanelProcessor;
  private validator: TemplateValidator;
  private store: TemplateStore;
  private dashboardService: DashboardService;

  constructor(
    store: TemplateStore,
    dashboardService: DashboardService
  ) {
    this.variableProcessor = new VariableProcessor();
    this.panelProcessor = new TemplatePanelProcessor();
    this.validator = new TemplateValidator();
    this.store = store;
    this.dashboardService = dashboardService;
  }

  async process(
    template: TemplateDefinition,
    values: Record<string, any>,
    options: ProcessingOptions = {}
  ): Promise<ProcessedTemplate> {
    try {
      // Step 1: Initial validation
      const validationResult = await this.validator.validateTemplate(template);
      if (!validationResult.isValid) {
        throw new TemplateValidationError(validationResult.errors);
      }

      // Step 2: Process variables
      const processedVariables = await this.variableProcessor.processTemplate(template, values);

      // Stop here if validateOnly is true
      if (options.validateOnly) {
        return processedVariables;
      }

      // Step 3: Process panels with processed variables
      const processedPanels = await Promise.all(
        template.panels.map(panel => 
          this.panelProcessor.processPanel(panel, processedVariables.variables)
        )
      );

      // Step 4: Create final processed template
      const processedTemplate: ProcessedTemplate = {
        ...processedVariables,
        panels: processedPanels
      };

      // Step 5: Validate processed template
      const finalValidation = await this.validator.validateProcessedTemplate(processedTemplate);
      if (!finalValidation.isValid) {
        throw new TemplateProcessingError(finalValidation.errors);
      }

      // Step 6: Store and create dashboard if not dry run
      if (!options.dryRun) {
        await this.persistProcessedTemplate(processedTemplate, options);
      }

      return processedTemplate;

    } catch (error) {
      // Enhance error with processing context
      throw this.enhanceError(error, template, values);
    }
  }

  private async persistProcessedTemplate(
    processed: ProcessedTemplate,
    options: ProcessingOptions
  ): Promise<void> {
    // Store processed template
    await this.store.saveProcessedTemplate(processed);

    // Create or update dashboard
    if (options.preserveState) {
      await this.dashboardService.updatePreservingState(processed);
    } else {
      await this.dashboardService.createOrUpdate(processed);
    }
  }

  private enhanceError(
    error: Error,
    template: TemplateDefinition,
    values: Record<string, any>
  ): Error {
    if (error instanceof TemplateValidationError || 
        error instanceof TemplateProcessingError) {
      return error;
    }

    return new TemplateProcessingError([
      `Unexpected error during template processing: ${error.message}`,
      `Template ID: ${template.id}`,
      `Template Version: ${template.version}`,
      `Variables: ${JSON.stringify(Object.keys(values))}`
    ]);
  }

  // Helper method for batch processing multiple templates
  async batchProcess(
    templates: TemplateDefinition[],
    valuesByTemplate: Record<string, Record<string, any>>,
    options: ProcessingOptions = {}
  ): Promise<Record<string, ProcessedTemplate>> {
    const results: Record<string, ProcessedTemplate> = {};
    const errors: Record<string, Error> = {};

    await Promise.all(
      templates.map(async template => {
        try {
          const values = valuesByTemplate[template.id];
          results[template.id] = await this.process(template, values, options);
        } catch (error) {
          errors[template.id] = error;
        }
      })
    );

    if (Object.keys(errors).length > 0) {
      throw new BatchProcessingError(errors);
    }

    return results;
  }
}

// Error classes
export class TemplateProcessingError extends Error {
  constructor(public errors: string[]) {
    super(errors.join('\n'));
    this.name = 'TemplateProcessingError';
  }
}

export class BatchProcessingError extends Error {
  constructor(public errors: Record<string, Error>) {
    super('Batch processing failed');
    this.name = 'BatchProcessingError';
  }
} 