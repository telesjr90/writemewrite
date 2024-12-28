import { createHash } from 'crypto';
import { 
  ExportFormat, 
  ExportOptions, 
  ExportResult, 
  ExportMetadata,
  ExportTransformation 
} from './types';
import { ExportError } from '../errors';

export class DataExportManager {
  private processors: Map<ExportFormat, ExportProcessor>;

  constructor() {
    this.processors = new Map();
    this.registerDefaultProcessors();
  }

  async exportData(
    data: any,
    options: ExportOptions,
    userId: string
  ): Promise<ExportResult> {
    try {
      // Validate options
      this.validateOptions(options);

      // Get appropriate processor
      const processor = this.getProcessor(options.format);

      // Apply pre-export transformations
      const transformedData = await this.applyTransformations(
        data,
        options.transformations || []
      );

      // Apply security measures
      const securedData = await this.applySecurity(
        transformedData,
        options.security
      );

      // Execute export
      const exportedData = await this.executeExport(
        processor,
        securedData,
        options
      );

      // Generate metadata
      const metadata = await this.generateMetadata(
        exportedData,
        options,
        userId
      );

      return {
        data: exportedData,
        metadata,
        format: options.format,
        filename: this.generateFilename(options)
      };

    } catch (error) {
      throw this.wrapError(error, options);
    }
  }

  private async executeExport(
    processor: ExportProcessor,
    data: any,
    options: ExportOptions
  ): Promise<Buffer> {
    // Filter fields if specified
    const filteredData = options.fields
      ? this.filterFields(data, options.fields)
      : data;

    // Execute the export
    return processor.process(filteredData, options);
  }

  private async applyTransformations(
    data: any,
    transformations: ExportTransformation[]
  ): Promise<any> {
    let transformed = data;

    for (const transformation of transformations) {
      transformed = await this.applyTransformation(
        transformed,
        transformation
      );
    }

    return transformed;
  }

  private async applyTransformation(
    data: any,
    transformation: ExportTransformation
  ): Promise<any> {
    switch (transformation.type) {
      case 'filter':
        return this.filterData(data, transformation.config);
      case 'sort':
        return this.sortData(data, transformation.config);
      case 'aggregate':
        return this.aggregateData(data, transformation.config);
      case 'transform':
        return this.transformData(data, transformation.config);
      default:
        throw new ExportError(
          `Unknown transformation type: ${transformation.type}`
        );
    }
  }

  private async applySecurity(
    data: any,
    security?: ExportSecurity
  ): Promise<any> {
    if (!security) return data;

    let securedData = data;

    if (security.removePersonalData) {
      securedData = this.removePersonalData(securedData);
    }

    if (security.watermark) {
      securedData = await this.addWatermark(securedData, security.watermark);
    }

    if (security.encryptionKey) {
      securedData = await this.encryptData(securedData, security.encryptionKey);
    }

    return securedData;
  }

  private async generateMetadata(
    data: Buffer,
    options: ExportOptions,
    userId: string
  ): Promise<ExportMetadata> {
    return {
      timestamp: new Date(),
      format: options.format,
      recordCount: this.countRecords(data),
      fileSize: data.length,
      checksum: this.calculateChecksum(data),
      exportedBy: userId
    };
  }

  private registerDefaultProcessors(): void {
    this.processors.set('json', new JsonExportProcessor());
    this.processors.set('csv', new CsvExportProcessor());
    this.processors.set('excel', new ExcelExportProcessor());
    this.processors.set('pdf', new PdfExportProcessor());
  }

  private getProcessor(format: ExportFormat): ExportProcessor {
    const processor = this.processors.get(format);
    if (!processor) {
      throw new ExportError(`No processor registered for format: ${format}`);
    }
    return processor;
  }

  private validateOptions(options: ExportOptions): void {
    if (!options.format) {
      throw new ExportError('Export format is required');
    }

    if (options.fields && !Array.isArray(options.fields)) {
      throw new ExportError('Fields must be an array');
    }

    if (options.security?.encryptionKey && options.format === 'pdf') {
      throw new ExportError('Encryption is not supported for PDF exports');
    }
  }

  private generateFilename(options: ExportOptions): string {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const base = options.filename || 'export';
    return `${base}-${timestamp}.${options.format}`;
  }

  private calculateChecksum(data: Buffer): string {
    return createHash('sha256').update(data).digest('hex');
  }

  private countRecords(data: Buffer): number {
    // Implement record counting logic based on format
    return 0; // Placeholder
  }

  private wrapError(error: Error, options: ExportOptions): Error {
    if (error instanceof ExportError) {
      return error;
    }

    return new ExportError(`Export failed for format ${options.format}`, {
      cause: error,
      options
    });
  }
} 