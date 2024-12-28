/**
 * Core template definition types
 */
export interface TemplateDefinition {
  id: string;
  version: string;
  metadata: TemplateMetadata;
  variables: TemplateVariable[];
  panels: TemplatePanel[];
  layout: TemplateLayout;
  defaults: TemplateDefaults;
}

export interface TemplateMetadata {
  name: string;
  description: string;
  category: string[];
  author: string;
  created: Date;
  updated: Date;
  tags: string[];
}

export interface TemplateDefaults {
  refreshInterval?: number;
  timezone?: string;
  editable: boolean;
  variables?: Record<string, any>;
}

export interface TemplateLayout {
  type: 'grid' | 'flexible';
  gridSize?: {
    columns: number;
    rows: number;
  };
  defaults: {
    width: number;
    height: number;
  };
} 