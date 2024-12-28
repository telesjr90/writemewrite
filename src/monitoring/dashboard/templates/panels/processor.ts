import { TemplatePanel, PanelTransformation, PanelType } from './types';
import { TransformationRegistry } from './transformations/registry';

export interface ProcessedPanel extends Omit<TemplatePanel, 'transformations'> {
  transformations: ProcessedTransformation[];
}

interface ProcessedTransformation extends PanelTransformation {
  processed: boolean;
  error?: string;
}

export class PanelProcessor {
  private transformationRegistry: TransformationRegistry;

  constructor() {
    this.transformationRegistry = new TransformationRegistry();
  }

  async processPanel(
    panel: TemplatePanel,
    variables: Record<string, any>
  ): Promise<ProcessedPanel> {
    // Process basic panel properties
    const processedPanel: ProcessedPanel = {
      ...panel,
      title: this.interpolateString(panel.title, variables),
      description: panel.description 
        ? this.interpolateString(panel.description, variables)
        : undefined,
      config: await this.processPanelConfig(panel.config, variables),
      transformations: await this.processTransformations(panel.transformations || [], variables)
    };

    // Handle panel repetition if configured
    if (panel.repeat) {
      return this.handlePanelRepetition(processedPanel, variables);
    }

    return processedPanel;
  }

  private async processPanelConfig(
    config: Record<string, any>,
    variables: Record<string, any>
  ): Promise<Record<string, any>> {
    const processed: Record<string, any> = {};

    for (const [key, value] of Object.entries(config)) {
      processed[key] = await this.processConfigValue(value, variables);
    }

    return processed;
  }

  private async processConfigValue(
    value: any,
    variables: Record<string, any>
  ): Promise<any> {
    if (Array.isArray(value)) {
      return Promise.all(
        value.map(item => this.processConfigValue(item, variables))
      );
    }

    if (typeof value === 'object' && value !== null) {
      return this.processPanelConfig(value, variables);
    }

    if (typeof value === 'string') {
      return this.interpolateString(value, variables);
    }

    return value;
  }

  private async processTransformations(
    transformations: PanelTransformation[],
    variables: Record<string, any>
  ): Promise<ProcessedTransformation[]> {
    return Promise.all(
      transformations.map(async (transform) => {
        try {
          const processor = this.transformationRegistry.getProcessor(transform.type);
          const processedConfig = await processor.processConfig(transform.config, variables);

          return {
            ...transform,
            config: processedConfig,
            processed: true
          };
        } catch (error) {
          return {
            ...transform,
            processed: false,
            error: error.message
          };
        }
      })
    );
  }

  private async handlePanelRepetition(
    panel: ProcessedPanel,
    variables: Record<string, any>
  ): Promise<ProcessedPanel> {
    if (!panel.repeat || !variables[panel.repeat.variable]) {
      return panel;
    }

    const values = Array.isArray(variables[panel.repeat.variable])
      ? variables[panel.repeat.variable]
      : [variables[panel.repeat.variable]];

    const repeatedPanels = values.map((value, index) => ({
      ...panel,
      id: `${panel.id}-${index}`,
      gridPos: this.calculateRepeatedPosition(panel.gridPos, index, panel.repeat),
      title: this.interpolateString(panel.title, { ...variables, [panel.repeat.variable]: value })
    }));

    return repeatedPanels[0]; // Return first panel for now, full repetition handled by dashboard
  }

  private calculateRepeatedPosition(
    basePos: GridPosition,
    index: number,
    repeat: PanelRepeat
  ): GridPosition {
    if (!basePos) return undefined;

    const { direction, maxPerRow = 4 } = repeat;
    const row = direction === 'v' ? index : Math.floor(index / maxPerRow);
    const col = direction === 'h' ? index % maxPerRow : 0;

    return {
      x: basePos.x + (col * basePos.w),
      y: basePos.y + (row * basePos.h),
      w: basePos.w,
      h: basePos.h
    };
  }

  private interpolateString(text: string, variables: Record<string, any>): string {
    return text.replace(/\${([^}]+)}/g, (match, variable) => {
      const value = this.getNestedValue(variables, variable);
      return value !== undefined ? String(value) : match;
    });
  }

  private getNestedValue(obj: Record<string, any>, path: string): any {
    return path.split('.').reduce((current, part) => current?.[part], obj);
  }
} 