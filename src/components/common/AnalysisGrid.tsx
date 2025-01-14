import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';

export interface AnalysisItem {
  id: string;
  title: string;
  description: string;
  type: 'strength' | 'weakness';
  category: string;
  impact: number;
  priority: 'low' | 'medium' | 'high';
  metrics?: {
    label: string;
    value: number;
    unit?: string;
  }[];
  actions?: {
    label: string;
    onClick: () => void;
    variant?: 'primary' | 'secondary' | 'danger';
  }[];
}

export interface AnalysisGridProps {
  items: AnalysisItem[];
  className?: string;
}

export const AnalysisGrid: React.FC<AnalysisGridProps> = ({
  items,
  className = '',
}) => {
  const [selectedType, setSelectedType] = useState<'all' | 'strength' | 'weakness'>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'priority' | 'impact'>('priority');

  const categories = useMemo(() => {
    const uniqueCategories = new Set(items.map(item => item.category));
    return ['all', ...Array.from(uniqueCategories)];
  }, [items]);

  const filteredAndSortedItems = useMemo(() => {
    let filtered = items.filter(item => {
      if (selectedType !== 'all' && item.type !== selectedType) return false;
      if (selectedCategory !== 'all' && item.category !== selectedCategory) return false;
      return true;
    });

    return filtered.sort((a, b) => {
      if (sortBy === 'priority') {
        const priorityOrder = { high: 3, medium: 2, low: 1 };
        return priorityOrder[b.priority] - priorityOrder[a.priority];
      }
      return b.impact - a.impact;
    });
  }, [items, selectedType, selectedCategory, sortBy]);

  const priorityColors = {
    low: 'bg-blue-50 text-blue-700',
    medium: 'bg-yellow-50 text-yellow-700',
    high: 'bg-red-50 text-red-700',
  };

  const typeColors = {
    strength: 'bg-green-50 border-green-200',
    weakness: 'bg-red-50 border-red-200',
  };

  return (
    <div className={`space-y-4 ${className}`}>
      <div className="flex flex-wrap gap-4">
        <select
          value={selectedType}
          onChange={(e) => setSelectedType(e.target.value as typeof selectedType)}
          className="px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="all">All Types</option>
          <option value="strength">Strengths</option>
          <option value="weakness">Weaknesses</option>
        </select>

        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          {categories.map(category => (
            <option key={category} value={category}>
              {category === 'all' ? 'All Categories' : category}
            </option>
          ))}
        </select>

        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
          className="px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="priority">Sort by Priority</option>
          <option value="impact">Sort by Impact</option>
        </select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredAndSortedItems.map((item) => (
          <motion.div
            key={item.id}
            layout
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className={`p-4 rounded-lg border ${typeColors[item.type]} shadow-sm`}
          >
            <div className="flex items-center gap-2 mb-2">
              <span className={`px-2 py-0.5 text-xs rounded-full ${priorityColors[item.priority]}`}>
                {item.priority}
              </span>
              <span className="text-sm text-gray-500">{item.category}</span>
            </div>

            <h3 className="text-lg font-semibold mb-2">{item.title}</h3>
            <p className="text-gray-600 mb-4">{item.description}</p>

            {item.metrics && item.metrics.length > 0 && (
              <div className="grid grid-cols-2 gap-4 mb-4">
                {item.metrics.map((metric, index) => (
                  <div key={index} className="text-center">
                    <div className="text-2xl font-semibold">
                      {metric.value}
                      {metric.unit && <span className="text-sm ml-1">{metric.unit}</span>}
                    </div>
                    <div className="text-sm text-gray-500">{metric.label}</div>
                  </div>
                ))}
              </div>
            )}

            <div className="flex items-center gap-2 mb-4">
              <span className="text-sm text-gray-500">Impact</span>
              <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-blue-500 transition-all duration-300"
                  style={{ width: `${item.impact}%` }}
                />
              </div>
              <span className="text-sm font-medium">{item.impact}%</span>
            </div>

            {item.actions && item.actions.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {item.actions.map((action, index) => {
                  const variantStyles = {
                    primary: 'bg-blue-500 hover:bg-blue-600 text-white',
                    secondary: 'bg-gray-100 hover:bg-gray-200 text-gray-700',
                    danger: 'bg-red-500 hover:bg-red-600 text-white',
                  };

                  return (
                    <button
                      key={index}
                      onClick={action.onClick}
                      className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors ${
                        variantStyles[action.variant || 'secondary']
                      }`}
                    >
                      {action.label}
                    </button>
                  );
                })}
              </div>
            )}
          </motion.div>
        ))}
      </div>
    </div>
  );
}; 