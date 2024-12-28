import { TemplatePanel, PanelType, GridPosition, ProcessedPanel } from '../types';
import { PanelValidationError } from '../errors';
import { TransformationRegistry } from '../panels/transformations/registry';

interface PanelProcessingOptions {
  preserveIds?: boolean;
  skipTransformations?: boolean;
  context?: Record<string, any>;
}

export class TemplatePanelProcessor {
  private transformationRegistry: TransformationRegistry;
  private interpolationRegex = /\${([^}]+)}/g;

  constructor() {
    this.transformationRegistry = new TransformationRegistry();
  }

  async processPanel(
    panel: TemplatePanel,
    values: Record<string, any>,
    options: PanelProcessingOptions = {}
  ): Promise<ProcessedPanel[]> {
    try {
      // Handle panel repetition first
      if (panel.repeat) {
        return this.processRepeatedPanel(panel, values, options);
      }

      // Process single panel
      const processedPanel = await this.processSinglePanel(panel, values, options);
      return [processedPanel];

    } catch (error) {
      throw new PanelValidationError(
        `Failed to process panel ${panel.id}: ${error.message}`,
        panel
      );
    }
  }

  private async processSinglePanel(
    panel: TemplatePanel,
    values: Record<string, any>,
    options: PanelProcessingOptions
  ): Promise<ProcessedPanel> {
    // Process basic properties
    const processed: ProcessedPanel = {
      ...panel,
      id: options.preserveIds ? panel.id : this.generatePanelId(panel.id),
      title: this.interpolateString(panel.title, values),
      description: panel.description 
        ? this.interpolateString(panel.description, values)
        : undefined
    };

    // Process panel configuration
    processed.config = await this.processPanelConfig(panel.config, values);

    // Process datasource if present
    if (panel.datasource) {
      processed.datasource = await this.processDatasource(panel.datasource, values);
    }

    // Process transformations unless skipped
    if (!options.skipTransformations && panel.transformations) {
      processed.transformations = await this.processTransformations(
        panel.transformations,
        values
      );
    }

    // Validate processed panel
    await this.validateProcessedPanel(processed);

    return processed;
  }

  private async processRepeatedPanel(
    panel: TemplatePanel,
    values: Record<string, any>,
    options: PanelProcessingOptions
  ): Promise<ProcessedPanel[]> {
    const { variable, direction = 'h', maxPerRow = 4 } = panel.repeat;
    const repeatValues = this.getRepeatValues(variable, values);

    if (!repeatValues || !repeatValues.length) {
      return [await this.processSinglePanel(panel, values, options)];
    }

    return Promise.all(
      repeatValues.map(async (value, index) => {
        const repeatContext = {
          ...values,
          [variable]: value,
          __repeatIndex: index,
          __repeatValue: value
        };

        const processedPanel = await this.processSinglePanel(
          panel,
          repeatContext,
          options
        );

        // Calculate grid position for repeated panel
        if (processedPanel.gridPos) {
          processedPanel.gridPos = this.calculateRepeatPosition(
            processedPanel.gridPos,
            index,
            direction,
            maxPerRow
          );
        }

        return processedPanel;
      })
    );
  }

  private async processPanelConfig(
    config: Record<string, any>,
    values: Record<string, any>
  ): Promise<Record<string, any>> {
    if (!config) return {};

    const processed: Record<string, any> = {};

    for (const [key, value] of Object.entries(config)) {
      processed[key] = await this.processConfigValue(value, values);
    }

    return processed;
  }

  private async processConfigValue(
    value: any,
    values: Record<string, any>
  ): Promise<any> {
    if (Array.isArray(value)) {
      return Promise.all(
        value.map(item => this.processConfigValue(item, values))
      );
    }

    if (typeof value === 'object' && value !== null) {
      return this.processPanelConfig(value, values);
    }

    if (typeof value === 'string') {
      return this.interpolateString(value, values);
    }

    return value;
  }

  private async processDatasource(
    datasource: TemplatePanel['datasource'],
    values: Record<string, any>
  ): Promise<TemplatePanel['datasource']> {
    if (!datasource) return undefined;

    return {
      ...datasource,
      uid: this.interpolateString(datasource.uid, values),
      config: await this.processPanelConfig(datasource.config, values)
    };
  }

  private async processTransformations(
    transformations: TemplatePanel['transformations'],
    values: Record<string, any>
  ): Promise<TemplatePanel['transformations']> {
    if (!transformations) return undefined;

    return Promise.all(
      transformations.map(async (transform) => {
        const processor = this.transformationRegistry.getProcessor(transform.type);
        const processedConfig = await processor.processConfig(transform.config, values);

        return {
          ...transform,
          config: processedConfig
        };
      })
    );
  }

  private calculateRepeatPosition(
    basePos: GridPosition,
    index: number,
    direction: 'h' | 'v',
    maxPerRow: number
  ): GridPosition {
    const row = direction === 'v' ? index : Math.floor(index / maxPerRow);
    const col = direction === 'h' ? index % maxPerRow : 0;

    return {
      x: basePos.x + (col * basePos.w),
      y: basePos.y + (row * basePos.h),
      w: basePos.w,
      h: basePos.h
    };
  }

  private getRepeatValues(variable: string, values: Record<string, any>): any[] {
    const value = this.getNestedValue(values, variable);
    if (!value) return [];
    return Array.isArray(value) ? value : [value];
  }

  private generatePanelId(baseId: string): string {
    return `${baseId}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  private interpolateString(text: string, values: Record<string, any>): string {
    return text.replace(this.interpolationRegex, (match, path) => {
      const value = this.getNestedValue(values, path);
      return value !== undefined ? String(value) : match;
    });
  }

  private getNestedValue(obj: Record<string, any>, path: string): any {
    return path.split('.').reduce((current, part) => current?.[part], obj);
  }

  private async validateProcessedPanel(panel: ProcessedPanel): Promise<void> {
    // Add validation logic here based on panel type
    const validator = this.getPanelTypeValidator(panel.type);
    if (validator) {
      await validator(panel);
    }
  }

  private getPanelTypeValidator(type: PanelType): ((panel: ProcessedPanel) => Promise<void>) | undefined {
    // Add specific validators for different panel types
    const validators: Partial<Record<PanelType, (panel: ProcessedPanel) => Promise<void>>> = {
      graph: this.validateGraphPanel.bind(this),
      table: this.validateTablePanel.bind(this),
      // Add more validators as needed
    };

    return validators[type];
  }

  private async validateGraphPanel(panel: ProcessedPanel): Promise<void> {
    // Add graph-specific validation
    if (!panel.config.metrics && !panel.config.targets) {
      throw new PanelValidationError('Graph panel requires metrics or targets', panel);
    }
  }

  private async validateTablePanel(panel: ProcessedPanel): Promise<void> {
    // Add table-specific validation
    if (!panel.config.columns) {
      throw new PanelValidationError('Table panel requires columns configuration', panel);
    }
  }
} 