import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export type ExportFormat = 'csv' | 'json' | 'pdf' | 'excel';

export interface ExportField {
  key: string;
  label: string;
  type: 'string' | 'number' | 'date' | 'boolean';
  format?: string;
  include?: boolean;
}

export interface ExportOptions {
  filename?: string;
  includeHeaders?: boolean;
  dateFormat?: string;
  numberFormat?: string;
  delimiter?: ',' | ';' | '\t';
  encoding?: 'utf-8' | 'utf-16';
  compress?: boolean;
}

export interface DataExportProps {
  data: Record<string, any>[];
  fields: ExportField[];
  formats?: ExportFormat[];
  defaultFormat?: ExportFormat;
  defaultOptions?: ExportOptions;
  onExport: (format: ExportFormat, fields: ExportField[], options: ExportOptions) => Promise<void>;
  className?: string;
}

export const DataExport: React.FC<DataExportProps> = ({
  data,
  fields: initialFields,
  formats = ['csv', 'json', 'pdf', 'excel'],
  defaultFormat = 'csv',
  defaultOptions = {
    includeHeaders: true,
    dateFormat: 'YYYY-MM-DD',
    numberFormat: '#,##0.00',
    delimiter: ',',
    encoding: 'utf-8',
    compress: false,
  },
  onExport,
  className = '',
}) => {
  const [selectedFormat, setSelectedFormat] = useState<ExportFormat>(defaultFormat);
  const [fields, setFields] = useState<ExportField[]>(
    initialFields.map(field => ({ ...field, include: true }))
  );
  const [options, setOptions] = useState<ExportOptions>(defaultOptions);
  const [isExporting, setIsExporting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFieldToggle = (key: string) => {
    setFields(fields.map(field =>
      field.key === key ? { ...field, include: !field.include } : field
    ));
  };

  const handleSelectAll = () => {
    setFields(fields.map(field => ({ ...field, include: true })));
  };

  const handleSelectNone = () => {
    setFields(fields.map(field => ({ ...field, include: false })));
  };

  const handleExport = async () => {
    setIsExporting(true);
    setError(null);

    try {
      await onExport(selectedFormat, fields.filter(f => f.include), options);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Export failed');
    } finally {
      setIsExporting(false);
    }
  };

  const formatIcons = {
    csv: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
      </svg>
    ),
    json: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
      </svg>
    ),
    pdf: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
      </svg>
    ),
    excel: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
      </svg>
    ),
  };

  return (
    <div className={`bg-white rounded-lg shadow-sm p-6 ${className}`} data-testid="data-export">
      <div className="space-y-6">
        {/* Format Selection */}
        <div>
          <h3 className="text-lg font-semibold mb-4">Export Format</h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {formats.map(format => (
              <button
                key={format}
                onClick={() => setSelectedFormat(format)}
                className={`
                  flex items-center justify-center gap-2 p-3 rounded-lg border transition-colors
                  ${selectedFormat === format
                    ? 'bg-blue-50 border-blue-500 text-blue-700'
                    : 'border-gray-200 hover:bg-gray-50'
                  }
                `}
              >
                {formatIcons[format]}
                <span className="font-medium capitalize">{format}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Field Selection */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold">Fields to Export</h3>
            <div className="flex items-center gap-2">
              <button
                onClick={handleSelectAll}
                className="text-sm text-blue-600 hover:text-blue-700"
              >
                Select All
              </button>
              <span className="text-gray-300">|</span>
              <button
                onClick={handleSelectNone}
                className="text-sm text-blue-600 hover:text-blue-700"
              >
                Select None
              </button>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {fields.map(field => (
              <label
                key={field.key}
                className="flex items-center gap-2 p-3 rounded-lg border border-gray-200 hover:bg-gray-50"
              >
                <input
                  type="checkbox"
                  checked={field.include}
                  onChange={() => handleFieldToggle(field.key)}
                  className="w-4 h-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                />
                <span className="flex-1">
                  <span className="block font-medium">{field.label}</span>
                  <span className="block text-sm text-gray-500 capitalize">{field.type}</span>
                </span>
              </label>
            ))}
          </div>
        </div>

        {/* Export Options */}
        <div>
          <h3 className="text-lg font-semibold mb-4">Export Options</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <label className="block">
              <span className="text-sm font-medium text-gray-700">Filename</span>
              <input
                type="text"
                value={options.filename || ''}
                onChange={e => setOptions({ ...options, filename: e.target.value })}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                placeholder={`export.${selectedFormat}`}
              />
            </label>

            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={options.includeHeaders}
                onChange={e => setOptions({ ...options, includeHeaders: e.target.checked })}
                className="w-4 h-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
              />
              <span className="text-sm font-medium text-gray-700">Include Headers</span>
            </label>

            {selectedFormat === 'csv' && (
              <label className="block">
                <span className="text-sm font-medium text-gray-700">Delimiter</span>
                <select
                  value={options.delimiter}
                  onChange={e => setOptions({ ...options, delimiter: e.target.value as ',' | ';' | '\t' })}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                >
                  <option value=",">Comma (,)</option>
                  <option value=";">Semicolon (;)</option>
                  <option value="\t">Tab</option>
                </select>
              </label>
            )}

            <label className="block">
              <span className="text-sm font-medium text-gray-700">Date Format</span>
              <input
                type="text"
                value={options.dateFormat}
                onChange={e => setOptions({ ...options, dateFormat: e.target.value })}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                placeholder="YYYY-MM-DD"
              />
            </label>

            <label className="block">
              <span className="text-sm font-medium text-gray-700">Number Format</span>
              <input
                type="text"
                value={options.numberFormat}
                onChange={e => setOptions({ ...options, numberFormat: e.target.value })}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                placeholder="#,##0.00"
              />
            </label>

            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={options.compress}
                onChange={e => setOptions({ ...options, compress: e.target.checked })}
                className="w-4 h-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
              />
              <span className="text-sm font-medium text-gray-700">Compress Export</span>
            </label>
          </div>
        </div>

        {/* Export Button */}
        <div className="flex items-center justify-between">
          <div className="text-sm text-gray-500">
            {data.length} records selected for export
          </div>
          <button
            onClick={handleExport}
            disabled={isExporting || fields.filter(f => f.include).length === 0}
            className={`
              flex items-center gap-2 px-4 py-2 rounded-md font-medium text-white
              ${isExporting || fields.filter(f => f.include).length === 0
                ? 'bg-gray-400 cursor-not-allowed'
                : 'bg-blue-500 hover:bg-blue-600'
              }
            `}
          >
            {isExporting ? (
              <>
                <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                <span>Exporting...</span>
              </>
            ) : (
              <>
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
                <span>Export Data</span>
              </>
            )}
          </button>
        </div>

        {/* Error Message */}
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="text-red-600 text-sm mt-2"
            >
              {error}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}; 