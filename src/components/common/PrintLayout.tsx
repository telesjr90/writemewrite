import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export interface PrintSection {
  id: string;
  title: string;
  content: React.ReactNode;
  pageBreak?: boolean;
  columns?: 1 | 2 | 3;
  orientation?: 'portrait' | 'landscape';
  showHeader?: boolean;
  showFooter?: boolean;
}

export interface PrintHeader {
  title?: string;
  subtitle?: string;
  logo?: string;
  date?: boolean;
  pageNumber?: boolean;
}

export interface PrintFooter {
  text?: string;
  copyright?: boolean;
  pageNumber?: boolean;
  date?: boolean;
}

export interface PrintLayoutProps {
  sections: PrintSection[];
  header?: PrintHeader;
  footer?: PrintFooter;
  pageSize?: 'a4' | 'letter' | 'legal';
  margins?: {
    top?: string;
    right?: string;
    bottom?: string;
    left?: string;
  };
  className?: string;
  onPrint?: () => void;
  onPreview?: () => void;
}

export const PrintLayout: React.FC<PrintLayoutProps> = ({
  sections,
  header = {},
  footer = {},
  pageSize = 'a4',
  margins = {
    top: '2cm',
    right: '2cm',
    bottom: '2cm',
    left: '2cm',
  },
  className = '',
  onPrint,
  onPreview,
}) => {
  const [isPrinting, setIsPrinting] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [previewMode, setPreviewMode] = useState(false);

  useEffect(() => {
    // Add print-specific styles when component mounts
    const style = document.createElement('style');
    style.id = 'print-styles';
    style.innerHTML = `
      @media print {
        @page {
          size: ${pageSize} ${sections.some(s => s.orientation === 'landscape') ? 'landscape' : 'portrait'};
          margin: ${margins.top} ${margins.right} ${margins.bottom} ${margins.left};
        }
        body * {
          visibility: hidden;
        }
        .print-layout, .print-layout * {
          visibility: visible;
        }
        .print-layout {
          position: absolute;
          left: 0;
          top: 0;
        }
        .no-print {
          display: none !important;
        }
        .page-break {
          page-break-after: always;
        }
      }
    `;
    document.head.appendChild(style);

    // Calculate total pages
    setTotalPages(sections.filter(s => s.pageBreak).length + 1);

    return () => {
      document.head.removeChild(style);
    };
  }, [sections, pageSize, margins]);

  const handlePrint = () => {
    setIsPrinting(true);
    onPrint?.();
    window.print();
    setIsPrinting(false);
  };

  const handlePreview = () => {
    setPreviewMode(true);
    onPreview?.();
  };

  const renderHeader = (section: PrintSection, pageNumber: number) => {
    if (!section.showHeader && !header) return null;

    return (
      <div className="print-header border-b border-gray-200 pb-4 mb-8">
        <div className="flex items-center justify-between">
          {header.logo && (
            <img src={header.logo} alt="Logo" className="h-8" />
          )}
          <div className="flex-1 text-center">
            {header.title && (
              <h1 className="text-2xl font-bold">{header.title}</h1>
            )}
            {header.subtitle && (
              <h2 className="text-lg text-gray-600">{header.subtitle}</h2>
            )}
          </div>
          <div className="text-sm text-gray-500 text-right">
            {header.date && (
              <div>{new Date().toLocaleDateString()}</div>
            )}
            {header.pageNumber && (
              <div>Page {pageNumber} of {totalPages}</div>
            )}
          </div>
        </div>
      </div>
    );
  };

  const renderFooter = (section: PrintSection, pageNumber: number) => {
    if (!section.showFooter && !footer) return null;

    return (
      <div className="print-footer border-t border-gray-200 pt-4 mt-8">
        <div className="flex items-center justify-between text-sm text-gray-500">
          <div>
            {footer.text}
            {footer.copyright && (
              <span>© {new Date().getFullYear()} All rights reserved.</span>
            )}
          </div>
          <div className="flex items-center gap-4">
            {footer.date && (
              <div>{new Date().toLocaleDateString()}</div>
            )}
            {footer.pageNumber && (
              <div>Page {pageNumber} of {totalPages}</div>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className={`print-layout ${className}`}>
      {/* Print Controls */}
      <div className="no-print mb-8 flex items-center justify-between bg-white p-4 rounded-lg shadow-sm">
        <div className="flex items-center gap-4">
          <button
            onClick={handlePrint}
            disabled={isPrinting}
            className={`
              flex items-center gap-2 px-4 py-2 rounded-md font-medium text-white
              ${isPrinting ? 'bg-gray-400' : 'bg-blue-500 hover:bg-blue-600'}
            `}
          >
            {isPrinting ? (
              <>
                <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                <span>Printing...</span>
              </>
            ) : (
              <>
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                </svg>
                <span>Print</span>
              </>
            )}
          </button>
          <button
            onClick={handlePreview}
            className="flex items-center gap-2 px-4 py-2 rounded-md font-medium text-gray-700 bg-gray-100 hover:bg-gray-200"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
            </svg>
            <span>Preview</span>
          </button>
        </div>
        <div className="flex items-center gap-4">
          <select
            value={pageSize}
            onChange={(e) => setCurrentPage(Number(e.target.value))}
            className="px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="a4">A4</option>
            <option value="letter">Letter</option>
            <option value="legal">Legal</option>
          </select>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="p-1 hover:bg-gray-100 rounded-full disabled:opacity-50"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <span className="text-sm text-gray-600">
              Page {currentPage} of {totalPages}
            </span>
            <button
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="p-1 hover:bg-gray-100 rounded-full disabled:opacity-50"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Print Content */}
      <div className={`print-content ${previewMode ? 'bg-white shadow-lg rounded-lg' : ''}`}>
        {sections.map((section, index) => (
          <div
            key={section.id}
            className={`
              print-section
              ${section.pageBreak ? 'page-break' : ''}
              ${previewMode ? 'p-8 mb-8' : ''}
            `}
            style={{
              display: previewMode && currentPage !== index + 1 ? 'none' : 'block',
            }}
          >
            {renderHeader(section, index + 1)}
            <div
              className={`
                grid gap-8
                ${section.columns === 2 ? 'grid-cols-2' : ''}
                ${section.columns === 3 ? 'grid-cols-3' : ''}
              `}
            >
              {section.content}
            </div>
            {renderFooter(section, index + 1)}
          </div>
        ))}
      </div>

      {/* Preview Mode Overlay */}
      <AnimatePresence>
        {previewMode && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center"
            onClick={() => setPreviewMode(false)}
          >
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
              className="bg-white p-8 rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-auto"
              onClick={e => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold">Print Preview</h2>
                <button
                  onClick={() => setPreviewMode(false)}
                  className="p-2 hover:bg-gray-100 rounded-full"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              <div className="print-preview">
                {sections[currentPage - 1] && (
                  <div className="border rounded-lg p-8">
                    {renderHeader(sections[currentPage - 1], currentPage)}
                    <div
                      className={`
                        grid gap-8
                        ${sections[currentPage - 1].columns === 2 ? 'grid-cols-2' : ''}
                        ${sections[currentPage - 1].columns === 3 ? 'grid-cols-3' : ''}
                      `}
                    >
                      {sections[currentPage - 1].content}
                    </div>
                    {renderFooter(sections[currentPage - 1], currentPage)}
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}; 