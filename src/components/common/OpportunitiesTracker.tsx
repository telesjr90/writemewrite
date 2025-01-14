import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';

export interface Opportunity {
  id: string;
  title: string;
  description: string;
  status: 'new' | 'in_progress' | 'completed' | 'blocked';
  category: string;
  priority: 'low' | 'medium' | 'high';
  effort: 'minimal' | 'moderate' | 'significant';
  roi: number;
  deadline?: string;
  assignee?: string;
  tags?: string[];
  metrics?: {
    label: string;
    value: number;
    unit?: string;
  }[];
  dependencies?: string[];
  actions: {
    label: string;
    onClick: () => void;
    variant?: 'primary' | 'secondary' | 'danger';
  }[];
}

export interface OpportunitiesTrackerProps {
  opportunities: Opportunity[];
  className?: string;
}

export const OpportunitiesTracker: React.FC<OpportunitiesTrackerProps> = ({
  opportunities,
  className = '',
}) => {
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'priority' | 'roi' | 'effort' | 'deadline'>('priority');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  const categories = useMemo(() => {
    const uniqueCategories = new Set(opportunities.map(opp => opp.category));
    return ['all', ...Array.from(uniqueCategories)];
  }, [opportunities]);

  const filteredAndSortedOpportunities = useMemo(() => {
    let filtered = opportunities.filter(opp => {
      if (selectedStatus !== 'all' && opp.status !== selectedStatus) return false;
      if (selectedCategory !== 'all' && opp.category !== selectedCategory) return false;
      return true;
    });

    return filtered.sort((a, b) => {
      const order = sortOrder === 'asc' ? 1 : -1;

      switch (sortBy) {
        case 'priority': {
          const priorityOrder = { high: 3, medium: 2, low: 1 };
          return (priorityOrder[b.priority] - priorityOrder[a.priority]) * order;
        }
        case 'roi':
          return (b.roi - a.roi) * order;
        case 'effort': {
          const effortOrder = { minimal: 1, moderate: 2, significant: 3 };
          return (effortOrder[b.effort] - effortOrder[a.effort]) * order;
        }
        case 'deadline': {
          if (!a.deadline) return 1;
          if (!b.deadline) return -1;
          return (new Date(b.deadline).getTime() - new Date(a.deadline).getTime()) * order;
        }
        default:
          return 0;
      }
    });
  }, [opportunities, selectedStatus, selectedCategory, sortBy, sortOrder]);

  const statusColors = {
    new: 'bg-blue-50 text-blue-700 border-blue-100',
    in_progress: 'bg-yellow-50 text-yellow-700 border-yellow-100',
    completed: 'bg-green-50 text-green-700 border-green-100',
    blocked: 'bg-red-50 text-red-700 border-red-100',
  };

  const priorityColors = {
    low: 'bg-gray-50 text-gray-700',
    medium: 'bg-yellow-50 text-yellow-700',
    high: 'bg-red-50 text-red-700',
  };

  const effortColors = {
    minimal: 'bg-green-50 text-green-700',
    moderate: 'bg-yellow-50 text-yellow-700',
    significant: 'bg-red-50 text-red-700',
  };

  return (
    <div className={`space-y-4 ${className}`} data-testid="opportunities-tracker">
      <div className="flex flex-wrap gap-4">
        <select
          value={selectedStatus}
          onChange={(e) => setSelectedStatus(e.target.value)}
          className="px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="all">All Statuses</option>
          <option value="new">New</option>
          <option value="in_progress">In Progress</option>
          <option value="completed">Completed</option>
          <option value="blocked">Blocked</option>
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

        <div className="flex items-center gap-2">
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            className="px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="priority">Sort by Priority</option>
            <option value="roi">Sort by ROI</option>
            <option value="effort">Sort by Effort</option>
            <option value="deadline">Sort by Deadline</option>
          </select>

          <button
            onClick={() => setSortOrder(order => order === 'asc' ? 'desc' : 'asc')}
            className="p-2 hover:bg-gray-100 rounded-md"
          >
            {sortOrder === 'asc' ? '↑' : '↓'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredAndSortedOpportunities.map((opp) => (
          <motion.div
            key={opp.id}
            layout
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className={`p-4 rounded-lg border ${statusColors[opp.status]} shadow-sm`}
          >
            <div className="flex items-center gap-2 mb-2">
              <span className={`px-2 py-0.5 text-xs rounded-full ${priorityColors[opp.priority]}`}>
                {opp.priority}
              </span>
              <span className={`px-2 py-0.5 text-xs rounded-full ${effortColors[opp.effort]}`}>
                {opp.effort}
              </span>
              <span className="text-sm text-gray-500">{opp.category}</span>
            </div>

            <h3 className="text-lg font-semibold mb-2">{opp.title}</h3>
            <p className="text-gray-600 mb-4">{opp.description}</p>

            {opp.assignee && (
              <div className="flex items-center gap-2 mb-2">
                <span className="text-sm text-gray-500">Assignee:</span>
                <span className="text-sm font-medium">{opp.assignee}</span>
              </div>
            )}

            {opp.deadline && (
              <div className="flex items-center gap-2 mb-2">
                <span className="text-sm text-gray-500">Deadline:</span>
                <span className="text-sm font-medium">
                  {new Date(opp.deadline).toLocaleDateString()}
                </span>
              </div>
            )}

            <div className="flex items-center gap-2 mb-4">
              <span className="text-sm text-gray-500">ROI</span>
              <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-blue-500 transition-all duration-300"
                  style={{ width: `${opp.roi}%` }}
                />
              </div>
              <span className="text-sm font-medium">{opp.roi}%</span>
            </div>

            {opp.metrics && opp.metrics.length > 0 && (
              <div className="grid grid-cols-2 gap-4 mb-4">
                {opp.metrics.map((metric, index) => (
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

            {opp.tags && opp.tags.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-4">
                {opp.tags.map((tag, index) => (
                  <span
                    key={index}
                    className="px-2 py-0.5 text-xs rounded-full bg-gray-100 text-gray-700"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}

            {opp.dependencies && opp.dependencies.length > 0 && (
              <div className="mb-4">
                <span className="text-sm text-gray-500">Dependencies:</span>
                <div className="flex flex-wrap gap-2 mt-1">
                  {opp.dependencies.map((dep, index) => (
                    <span
                      key={index}
                      className="px-2 py-0.5 text-xs rounded-full bg-purple-50 text-purple-700"
                    >
                      {dep}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="flex flex-wrap gap-2">
              {opp.actions.map((action, index) => {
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
          </motion.div>
        ))}
      </div>
    </div>
  );
}; 