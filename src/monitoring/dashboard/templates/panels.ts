export interface TemplatePanel {
  id: string;
  type: PanelType;
  title: string;
  description?: string;
  gridPos?: {
    x: number;
    y: number;
    w: number;
    h: number;
  };
  config: PanelConfig;
  variables?: string[];
  datasource?: PanelDatasource;
  transformations?: PanelTransformation[];
}

export type PanelType = 
  | 'graph' 
  | 'gauge' 
  | 'table' 
  | 'heatmap' 
  | 'stat' 
  | 'text';

export interface PanelDatasource {
  type: string;
  uid: string;
  config: Record<string, any>;
}

export interface PanelTransformation {
  id: string;
  type: TransformationType;
  config: Record<string, any>;
}

export type TransformationType = 
  | 'filter'
  | 'groupBy'
  | 'aggregate'
  | 'join'
  | 'calculate'; 