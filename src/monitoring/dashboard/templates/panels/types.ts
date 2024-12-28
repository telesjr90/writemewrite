export interface TemplatePanel {
  id: string;
  type: PanelType;
  title: string;
  description?: string;
  gridPos?: GridPosition;
  config: PanelConfig;
  datasource?: PanelDatasource;
  transformations?: PanelTransformation[];
  repeat?: PanelRepeat;
}

export interface GridPosition {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface PanelRepeat {
  variable: string;
  direction: 'h' | 'v';
  maxPerRow?: number;
}

export type PanelType = 
  | 'graph'
  | 'gauge'
  | 'stat'
  | 'table'
  | 'heatmap'
  | 'text'
  | 'row';

export interface PanelConfig {
  [key: string]: any;
}

export interface PanelDatasource {
  type: string;
  uid: string;
  config: Record<string, any>;
}

export interface PanelTransformation {
  id: string;
  type: TransformationType;
  config: TransformationConfig;
}

export type TransformationType = 
  | 'filter'
  | 'groupBy'
  | 'aggregate'
  | 'join'
  | 'calculate'
  | 'rename'
  | 'organize'; 