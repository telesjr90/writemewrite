import React, { useState, useMemo, useCallback } from 'react';
import { useBeliefSystem } from '../../contexts/AnalysisContext';
import { LoadingSpinner } from '../common/LoadingSpinner';
import { ErrorDisplay } from '../error/ErrorDisplay';
import { ImpactMap } from '../visualization/ImpactMap';
import { ImpactMetrics } from '../visualization/ImpactMetrics';
import { ImpactTimeline } from '../visualization/ImpactTimeline';
import { VirtualizedList } from '../common/VirtualizedList';
import { usePerformanceMonitor } from '../../hooks/usePerformanceMonitor';
import { monitoring } from '../../services/monitoring';
import type { Impact, ImpactFilter, ImpactSort } from '../../types/impact';

export const ImpactAnalysisView: React.FC = () => {
  const { 
    impactAnalysis,
    loading,
    error,
    updateImpactAnalysis
  } = useBeliefSystem();

  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [filter, setFilter] = useState<ImpactFilter>({});
  const [sort, setSort] = useState<ImpactSort>({
    field: 'magnitude',
    direction: 'desc'
  });

  // Monitor performance
  usePerformanceMonitor('ImpactAnalysisView');

  // Log component mount
  React.useEffect(() => {
    monitoring.logEvent('impact_analysis_view_mounted');
    return () => {
      monitoring.logEvent('impact_analysis_view_unmounted');
    };
  }, []);

  // Filter and sort impacts
  const filteredImpacts = useMemo(() => {
    if (!impactAnalysis) return [];

    let results = [...impactAnalysis.impacts];

    // Apply category filter
    if (selectedCategory) {
      results = results.filter(i => i.category === selectedCategory);
    }

    // Apply custom filters
    if (filter.status) {
      results = results.filter(i => i.status === filter.status);
    }
    if (filter.minMagnitude) {
      results = results.filter(i => i.magnitude >= filter.minMagnitude);
    }
    if (filter.minConfidence) {
      results = results.filter(i => i.confidence >= filter.minConfidence);
    }

    // Apply sorting
    results.sort((a, b) => {
      const aValue = sort.field === 'effectCount' ? a.effects.length : a[sort.field];
      const bValue = sort.field === 'effectCount' ? b.effects.length : b[sort.field];
      return sort.direction === 'asc' ? aValue - bValue : bValue - aValue;
    });

    return results;
  }, [impactAnalysis, selectedCategory, filter, sort]);

  // Handle filter changes
  const handleFilterChange = useCallback((newFilter: Partial<ImpactFilter>) => {
    setFilter(prev => ({ ...prev, ...newFilter }));
    monitoring.logEvent('impact_filter_changed', { filter: newFilter });
  }, []);

  // Handle sort changes
  const handleSortChange = useCallback((field: keyof Impact | 'effectCount') => {
    setSort(prev => ({
      field,
      direction: prev.field === field && prev.direction === 'asc' ? 'desc' : 'asc'
    }));
    monitoring.logEvent('impact_sort_changed', { field });
  }, []);

  // Handle category selection
  const handleCategorySelect = useCallback((category: string | null) => {
    setSelectedCategory(category);
    monitoring.logEvent('impact_category_selected', { category });
  }, []);

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorDisplay error={error} />;
  if (!impactAnalysis) return <div>No impact analysis available</div>;

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold">Impact Analysis</h2>

      {/* Controls */}
      <div className="flex justify-between items-center">
        <div className="space-x-4">
          <select
            value={filter.status || ''}
            onChange={e => handleFilterChange({ status: e.target.value as Impact['status'] || undefined })}
            className="px-3 py-2 border rounded"
          >
            <option value="">All Statuses</option>
            <option value="potential">Potential</option>
            <option value="active">Active</option>
            <option value="resolved">Resolved</option>
            <option value="mitigated">Mitigated</option>
          </select>

          <select
            value={sort.field}
            onChange={e => handleSortChange(e.target.value as keyof Impact | 'effectCount')}
            className="px-3 py-2 border rounded"
          >
            <option value="magnitude">Magnitude</option>
            <option value="confidence">Confidence</option>
            <option value="effectCount">Effect Count</option>
          </select>
        </div>

        <div className="text-sm text-gray-500">
          Showing {filteredImpacts.length} of {impactAnalysis.impacts.length} impacts
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Impact Map */}
        <div className="bg-white p-4 rounded-lg shadow">
          <h3 className="text-lg font-semibold mb-4">Impact Map</h3>
          <ImpactMap
            impacts={filteredImpacts}
            connections={impactAnalysis.connections}
            onCategorySelect={handleCategorySelect}
            selectedCategory={selectedCategory}
          />
        </div>

        {/* Impact Metrics */}
        <div className="bg-white p-4 rounded-lg shadow">
          <h3 className="text-lg font-semibold mb-4">Impact Metrics</h3>
          <ImpactMetrics
            metrics={impactAnalysis.metrics}
            selectedCategory={selectedCategory}
          />
        </div>

        {/* Impact Timeline */}
        <div className="bg-white p-4 rounded-lg shadow col-span-2">
          <h3 className="text-lg font-semibold mb-4">Impact Timeline</h3>
          <ImpactTimeline
            timeline={impactAnalysis.timeline}
            selectedCategory={selectedCategory}
          />
        </div>

        {/* Impact List */}
        <div className="bg-white p-4 rounded-lg shadow col-span-2">
          <h3 className="text-lg font-semibold mb-4">Impacts</h3>
          <VirtualizedList
            items={filteredImpacts}
            height={400}
            itemHeight={100}
            renderItem={(impact) => (
              <div key={impact.id} className="p-4 border-b">
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="font-medium">{impact.name}</h4>
                    <p className="text-sm text-gray-600">{impact.description}</p>
                    <div className="mt-2 flex items-center space-x-2">
                      <span className="text-xs bg-gray-100 px-2 py-1 rounded">
                        {impact.category}
                      </span>
                      <span className={`text-xs px-2 py-1 rounded ${
                        impact.status === 'active' ? 'bg-red-100 text-red-800' :
                        impact.status === 'potential' ? 'bg-yellow-100 text-yellow-800' :
                        impact.status === 'mitigated' ? 'bg-green-100 text-green-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {impact.status}
                      </span>
                      <span className="text-xs text-gray-500">
                        Magnitude: {impact.magnitude.toFixed(2)}
                      </span>
                    </div>
                  </div>
                  <div className="text-sm text-gray-500">
                    {impact.effects.length} effects
                  </div>
                </div>
              </div>
            )}
          />
        </div>
      </div>
    </div>
  );
}; 