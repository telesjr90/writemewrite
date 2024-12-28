export interface TemplateVersion {
  id: string;
  templateId: string;
  version: string;
  changes: TemplateChanges;
  metadata: VersionMetadata;
  state: VersionState;
  migration?: TemplateMigration;
}

export interface TemplateChanges {
  addedVariables: string[];
  removedVariables: string[];
  modifiedVariables: VariableChange[];
  addedPanels: string[];
  removedPanels: string[];
  modifiedPanels: PanelChange[];
  configChanges: ConfigChange[];
}

export interface VariableChange {
  name: string;
  changes: {
    field: string;
    oldValue: any;
    newValue: any;
  }[];
}

export interface PanelChange {
  id: string;
  changes: {
    field: string;
    oldValue: any;
    newValue: any;
  }[];
}

export interface ConfigChange {
  path: string[];
  oldValue: any;
  newValue: any;
}

export interface VersionMetadata {
  author: string;
  timestamp: Date;
  comment: string;
  tags?: string[];
  reviewedBy?: string;
  reviewedAt?: Date;
}

export interface VersionState {
  status: 'draft' | 'published' | 'deprecated';
  isLatest: boolean;
  isStable: boolean;
  compatibilityFlags?: string[];
}

export interface TemplateMigration {
  fromVersion: string;
  toVersion: string;
  steps: MigrationStep[];
  validation: MigrationValidation;
}

export interface MigrationStep {
  type: 'add' | 'remove' | 'modify' | 'rename' | 'transform';
  target: string;
  config: Record<string, any>;
}

export interface MigrationValidation {
  rules: ValidationRule[];
  onFailure: 'abort' | 'warn' | 'ignore';
}

export interface ValidationRule {
  condition: string;
  message: string;
  severity: 'error' | 'warning' | 'info';
} 