export interface TemplateVariable {
  name: string;
  type: VariableType;
  label: string;
  description?: string;
  required: boolean;
  default?: any;
  validation?: VariableValidation;
  dependencies?: VariableDependencies;
}

export type VariableType = 
  | 'string' 
  | 'number' 
  | 'boolean' 
  | 'select' 
  | 'multi-select' 
  | 'datetime'
  | 'json';

export interface VariableValidation {
  pattern?: string;
  min?: number;
  max?: number;
  options?: string[];
  custom?: (value: any) => boolean | Promise<boolean>;
}

export interface VariableDependencies {
  [key: string]: {
    field: string;
    condition: (value: any) => boolean;
  };
} 