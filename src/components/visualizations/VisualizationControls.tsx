import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
    setVisualizationMode,
    updateFilters
} from '../../store/slices/uiSlice';
import { Select, Button } from '../common';

interface Props {
    className?: string;
}

const VisualizationControls: React.FC<Props> = ({ className }) => {
    const dispatch = useDispatch();
    const mode = useSelector((state: any) => state.ui.visualizationMode);
    const filters = useSelector((state: any) => state.ui.filters);

    const handleModeChange = (
        event: React.ChangeEvent<HTMLSelectElement>
    ) => {
        dispatch(setVisualizationMode(event.target.value as 'graph' | 'list'));
    };

    const handleFilterChange = (
        key: keyof typeof filters,
        value: any
    ) => {
        dispatch(updateFilters({ [key]: value }));
    };

    return (
        <div className={`flex items-center space-x-4 ${className}`}>
            <Select
                value={mode}
                onChange={handleModeChange}
                options={[
                    { value: 'graph', label: 'Graph View' },
                    { value: 'list', label: 'List View' }
                ]}
            />

            <div className="flex items-center space-x-2">
                <label className="text-sm">Min. Confidence:</label>
                <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.1"
                    value={filters.minConfidence}
                    onChange={e => handleFilterChange(
                        'minConfidence',
                        parseFloat(e.target.value)
                    )}
                    className="w-32"
                />
                <span className="text-sm">
                    {(filters.minConfidence * 100).toFixed(0)}%
                </span>
            </div>

            <div className="flex items-center space-x-4">
                <label className="flex items-center space-x-2">
                    <input
                        type="checkbox"
                        checked={filters.showRelationships}
                        onChange={e => handleFilterChange(
                            'showRelationships',
                            e.target.checked
                        )}
                    />
                    <span className="text-sm">Show Relationships</span>
                </label>

                <label className="flex items-center space-x-2">
                    <input
                        type="checkbox"
                        checked={filters.showTraits}
                        onChange={e => handleFilterChange(
                            'showTraits',
                            e.target.checked
                        )}
                    />
                    <span className="text-sm">Show Traits</span>
                </label>
            </div>
        </div>
    );
};

export default VisualizationControls; 