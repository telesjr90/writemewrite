import { ExportOptions } from './types';

export interface ExportProcessor {
  process(data: any, options: ExportOptions): Promise<Buffer>;
}

export class JsonExportProcessor implements ExportProcessor {
  async process(data: any, options: ExportOptions): Promise<Buffer> {
    const jsonString = JSON.stringify(data, null, 2);
    return Buffer.from(jsonString, 'utf-8');
  }
}

export class CsvExportProcessor implements ExportProcessor {
  async process(data: any, options: ExportOptions): Promise<Buffer> {
    if (!Array.isArray(data)) {
      throw new Error('CSV export requires array data');
    }

    const headers = this.extractHeaders(data);
    const rows = this.convertToRows(data, headers);
    const csv = this.generateCsv(headers, rows);

    return Buffer.from(csv, 'utf-8');
  }

  private extractHeaders(data: any[]): string[] {
    const headers = new Set<string>();
    data.forEach(item => {
      Object.keys(item).forEach(key => headers.add(key));
    });
    return Array.from(headers);
  }

  private convertToRows(data: any[], headers: string[]): string[][] {
    return data.map(item =>
      headers.map(header => 
        this.formatCsvValue(item[header])
      )
    );
  }

  private formatCsvValue(value: any): string {
    if (value === null || value === undefined) return '';
    if (typeof value === 'object') return JSON.stringify(value);
    return String(value);
  }

  private generateCsv(headers: string[], rows: string[][]): string {
    const headerRow = headers.join(',');
    const dataRows = rows.map(row => row.join(','));
    return [headerRow, ...dataRows].join('\n');
  }
}

export class ExcelExportProcessor implements ExportProcessor {
  async process(data: any, options: ExportOptions): Promise<Buffer> {
    // Implement Excel export
    throw new Error('Excel export not implemented');
  }
}

export class PdfExportProcessor implements ExportProcessor {
  async process(data: any, options: ExportOptions): Promise<Buffer> {
    // Implement PDF export
    throw new Error('PDF export not implemented');
  }
} 