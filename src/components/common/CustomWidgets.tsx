import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export type WidgetSize = 'small' | 'medium' | 'large';
export type WidgetType = 'chart' | 'metric' | 'list' | 'table' | 'custom';

export interface WidgetAction {
  label: string;
  onClick: () => void;
  icon?: React.ReactNode;
}

export interface Widget {
  id: string;
  title: string;
  type: WidgetType;
  size: WidgetSize;
  content: React.ReactNode;
  description?: string;
  actions?: WidgetAction[];
  refreshInterval?: number;
  isLoading?: boolean;
  error?: string;
  lastUpdated?: string;
}

export interface CustomWidgetsProps {
  widgets: Widget[];
  onWidgetResize?: (widgetId: string, newSize: WidgetSize) => void;
  onWidgetRemove?: (widgetId: string) => void;
  onWidgetRefresh?: (widgetId: string) => void;
  className?: string;
}

export const CustomWidgets: React.FC<CustomWidgetsProps> = ({
  widgets,
  onWidgetResize,
  onWidgetRemove,
  onWidgetRefresh,
  className = '',
}) => {
  const [expandedWidget, setExpandedWidget] = useState<string | null>(null);

  const sizeClasses = {
    small: 'col-span-1',
    medium: 'col-span-2',
    large: 'col-span-3',
  };

  const handleExpand = (widgetId: string) => {
    setExpandedWidget(expandedWidget === widgetId ? null : widgetId);
  };

  const handleResize = (widget: Widget) => {
    if (!onWidgetResize) return;

    const sizes: WidgetSize[] = ['small', 'medium', 'large'];
    const currentIndex = sizes.indexOf(widget.size);
    const nextSize = sizes[(currentIndex + 1) % sizes.length];
    onWidgetResize(widget.id, nextSize);
  };

  return (
    <div className={`space-y-4 ${className}`} data-testid="custom-widgets">
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {widgets.map((widget) => (
          <motion.div
            key={widget.id}
            layout
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className={`
              ${sizeClasses[widget.size]}
              bg-white rounded-lg shadow-sm overflow-hidden
              ${expandedWidget === widget.id ? 'col-span-full' : ''}
            `}
          >
            <div className="p-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold">{widget.title}</h3>
                <div className="flex items-center gap-2">
                  {onWidgetRefresh && (
                    <button
                      onClick={() => onWidgetRefresh(widget.id)}
                      className="p-1 hover:bg-gray-100 rounded-full"
                      title="Refresh"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                      </svg>
                    </button>
                  )}
                  {onWidgetResize && (
                    <button
                      onClick={() => handleResize(widget)}
                      className="p-1 hover:bg-gray-100 rounded-full"
                      title="Resize"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
                      </svg>
                    </button>
                  )}
                  <button
                    onClick={() => handleExpand(widget.id)}
                    className="p-1 hover:bg-gray-100 rounded-full"
                    title={expandedWidget === widget.id ? 'Collapse' : 'Expand'}
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      {expandedWidget === widget.id ? (
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
                      ) : (
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                      )}
                    </svg>
                  </button>
                  {onWidgetRemove && (
                    <button
                      onClick={() => onWidgetRemove(widget.id)}
                      className="p-1 hover:bg-gray-100 rounded-full text-red-500"
                      title="Remove"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  )}
                </div>
              </div>

              {widget.description && (
                <p className="text-sm text-gray-600 mb-4">{widget.description}</p>
              )}

              <AnimatePresence mode="wait">
                {widget.isLoading ? (
                  <motion.div
                    key="loading"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex items-center justify-center py-8"
                  >
                    <svg className="w-8 h-8 animate-spin text-blue-500" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                  </motion.div>
                ) : widget.error ? (
                  <motion.div
                    key="error"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="text-center py-8"
                  >
                    <div className="text-red-500 mb-2">
                      <svg className="w-8 h-8 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                    <p className="text-sm text-gray-600">{widget.error}</p>
                  </motion.div>
                ) : (
                  <motion.div
                    key="content"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                  >
                    {widget.content}
                  </motion.div>
                )}
              </AnimatePresence>

              {widget.actions && widget.actions.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-4">
                  {widget.actions.map((action, index) => (
                    <button
                      key={index}
                      onClick={action.onClick}
                      className="flex items-center gap-1 px-3 py-1.5 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md transition-colors"
                    >
                      {action.icon}
                      {action.label}
                    </button>
                  ))}
                </div>
              )}

              {widget.lastUpdated && (
                <div className="mt-4 text-xs text-gray-500">
                  Last updated: {widget.lastUpdated}
                </div>
              )}
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}; 