import { TemplateDefinition, ProcessedTemplate } from '../types';

export interface TemplateInstance {
  id: string;
  templateId: string;
  templateVersion: string;
  name: string;
  description?: string;
  values: Record<string, any>;
  processed: ProcessedTemplate;
  metadata: InstanceMetadata;
  status: InstanceStatus;
}

export interface InstanceMetadata {
  created: Date;
  updated: Date;
  createdBy: string;
  updatedBy: string;
  tags?: string[];
  environment?: string;
}

export interface InstanceStatus {
  state: 'draft' | 'active' | 'archived' | 'error';
  lastSync?: Date;
  error?: string;
  validationStatus: ValidationStatus;
}

export interface ValidationStatus {
  isValid: boolean;
  errors: string[];
  lastValidated: Date;
}

export interface InstanceCreationOptions {
  name?: string;
  description?: string;
  tags?: string[];
  environment?: string;
  validateOnly?: boolean;
  dryRun?: boolean;
} 