export type ExportFormat = 'json' | 'csv' | 'excel' | 'pdf';

export interface ExportOptions {
  format: ExportFormat;
  filename?: string;
  includeMetadata?: boolean;
  filters?: Record<string, any>;
  fields?: string[];
  transformations?: ExportTransformation[];
  security?: ExportSecurity;
}

export interface ExportTransformation {
  type: 'filter' | 'sort' | 'aggregate' | 'transform';
  config: Record<string, any>;
}

export interface ExportSecurity {
  removePersonalData?: boolean;
  encryptionKey?: string;
  watermark?: string;
  accessControl?: string[];
}

export interface ExportResult {
  data: Buffer;
  metadata: ExportMetadata;
  format: ExportFormat;
  filename: string;
}

export interface ExportMetadata {
  timestamp: Date;
  format: ExportFormat;
  recordCount: number;
  fileSize: number;
  checksum: string;
  exportedBy: string;
} 