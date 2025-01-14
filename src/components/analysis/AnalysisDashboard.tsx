import React, { useCallback, useState } from 'react';
import { AnalysisCategory, CategoryFilter } from './CategoryFilter';
import { ProgressMetrics, ProgressVisuals } from './ProgressVisuals';
import { AnalysisStatus, RealTimeControls } from './RealTimeControls';
import { TrendData, TrendDirection, TrendIndicators } from './TrendIndicators';

interface AnalysisDashboardProps {
  onCategoryChange?: (categories: string[]) => void;
  onFilterChange?: (categoryId: string, filters: Record<string, any>) => void;
  onTrendClick?: (trendId: string) => void;
  onSectionClick?: (sectionId: string) => void;
  onAnalysisStart?: () => void;
  onAnalysisPause?: () => void;
  onAnalysisResume?: () => void;
  onAnalysisStop?: () => void;
  onMemoryOptimize?: () => void;
}

export const AnalysisDashboard: React.FC<AnalysisDashboardProps> = ({
  onCategoryChange,
  onFilterChange,
  onTrendClick,
  onSectionClick,
  onAnalysisStart,
  onAnalysisPause,
  onAnalysisResume,
  onAnalysisStop,
  onMemoryOptimize,
}) => {
  // Sample data - in a real app, this would come from props or a data service
  const [categories] = useState<AnalysisCategory[]>([
    {
      id: 'content',
      name: 'Content Analysis',
      description: 'Analyze content patterns and structure',
      filters: [
        { id: 'complexity', name: 'Complexity', value: '', type: 'range' },
        { id: 'style', name: 'Writing Style', value: '', type: 'text' },
      ],
      active: true,
    },
    {
      id: 'characters',
      name: 'Character Analysis',
      description: 'Analyze character interactions and development',
      filters: [
        { id: 'arc', name: 'Character Arc', value: '', type: 'text' },
        { id: 'depth', name: 'Character Depth', value: '', type: 'range' },
      ],
      active: true,
    },
    {
      id: 'plot',
      name: 'Plot Analysis',
      description: 'Analyze plot structure and progression',
      filters: [
        { id: 'tension', name: 'Tension', value: '', type: 'range' },
        { id: 'pacing', name: 'Pacing', value: '', type: 'range' },
      ],
      active: true,
    },
  ]);

  const [trends] = useState<TrendData[]>([
    {
      id: 'flow',
      name: 'Narrative Flow',
      direction: TrendDirection.UP,
      currentValue: 85,
      previousValue: 75,
      history: [
        { value: 75, timestamp: Date.now() - 5000 },
        { value: 78, timestamp: Date.now() - 4000 },
        { value: 82, timestamp: Date.now() - 3000 },
        { value: 80, timestamp: Date.now() - 2000 },
        { value: 85, timestamp: Date.now() - 1000 },
      ],
      color: '#2ecc71',
    },
    {
      id: 'pace',
      name: 'Story Pacing',
      direction: TrendDirection.STABLE,
      currentValue: 70,
      previousValue: 68,
      history: [
        { value: 68, timestamp: Date.now() - 5000 },
        { value: 72, timestamp: Date.now() - 4000 },
        { value: 69, timestamp: Date.now() - 3000 },
        { value: 71, timestamp: Date.now() - 2000 },
        { value: 70, timestamp: Date.now() - 1000 },
      ],
      color: '#3498db',
    },
    {
      id: 'quality',
      name: 'Overall Quality',
      direction: TrendDirection.UP,
      currentValue: 90,
      previousValue: 82,
      history: [
        { value: 82, timestamp: Date.now() - 5000 },
        { value: 85, timestamp: Date.now() - 4000 },
        { value: 87, timestamp: Date.now() - 3000 },
        { value: 88, timestamp: Date.now() - 2000 },
        { value: 90, timestamp: Date.now() - 1000 },
      ],
      color: '#9b59b6',
    },
  ]);

  const [metrics] = useState<ProgressMetrics>({
    tension: 75,
    pacing: 65,
    flow: TrendDirection.UP,
    quality: TrendDirection.UP,
  });

  const [status, setStatus] = useState<AnalysisStatus>({
    isRunning: false,
    currentTask: 'Initializing analysis...',
    progress: 0,
    memoryStats: {
      heapUsed: 256 * 1024 * 1024, // 256MB
      heapTotal: 512 * 1024 * 1024, // 512MB
      externalMemory: 0,
      cacheSize: 128 * 1024 * 1024, // 128MB
      timestamp: Date.now(),
    },
  });

  const handleStart = useCallback(() => {
    setStatus(prev => ({ ...prev, isRunning: true }));
    onAnalysisStart?.();
  }, [onAnalysisStart]);

  const handlePause = useCallback(() => {
    setStatus(prev => ({ ...prev, isRunning: false }));
    onAnalysisPause?.();
  }, [onAnalysisPause]);

  const handleResume = useCallback(() => {
    setStatus(prev => ({ ...prev, isRunning: true }));
    onAnalysisResume?.();
  }, [onAnalysisResume]);

  const handleStop = useCallback(() => {
    setStatus(prev => ({ ...prev, isRunning: false, progress: 0 }));
    onAnalysisStop?.();
  }, [onAnalysisStop]);

  const handleOptimize = useCallback(() => {
    onMemoryOptimize?.();
  }, [onMemoryOptimize]);

  return (
    <div className="analysis-dashboard">
      <div className="dashboard-header">
        <h2>Analysis Dashboard</h2>
        <div className="header-controls">
          <button className="settings-button">⚙️</button>
        </div>
      </div>

      <div className="dashboard-grid">
        <div className="categories-panel">
          <CategoryFilter
            categories={categories}
            onCategoryChange={onCategoryChange}
            onFilterChange={onFilterChange}
          />
        </div>

        <div className="trends-panel">
          <TrendIndicators trends={trends} onTrendClick={onTrendClick} />
        </div>

        <div className="progress-panel">
          <ProgressVisuals
            metrics={metrics}
            sections={[
              {
                id: 'content',
                name: 'Content Analysis',
                value: 80,
                color: '#2ecc71',
                description: 'Analyzing content patterns and structure',
              },
              {
                id: 'characters',
                name: 'Character Analysis',
                value: 65,
                color: '#3498db',
                description: 'Analyzing character interactions and development',
              },
              {
                id: 'plot',
                name: 'Plot Analysis',
                value: 75,
                color: '#9b59b6',
                description: 'Analyzing plot structure and progression',
              },
            ]}
            onSectionClick={onSectionClick}
          />
        </div>

        <div className="controls-panel">
          <RealTimeControls
            status={status}
            onStart={handleStart}
            onPause={handlePause}
            onResume={handleResume}
            onStop={handleStop}
            onOptimize={handleOptimize}
          />
        </div>
      </div>

      <style jsx>{`
        .analysis-dashboard {
          background: #f8f9fa;
          border-radius: 8px;
          padding: 1.5rem;
          height: 100%;
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }

        .dashboard-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .dashboard-header h2 {
          margin: 0;
          color: #2c3e50;
          font-size: 1.5rem;
        }

        .header-controls {
          display: flex;
          gap: 1rem;
        }

        .settings-button {
          background: none;
          border: none;
          font-size: 1.2rem;
          cursor: pointer;
          padding: 0.5rem;
          border-radius: 4px;
          transition: background-color 0.2s;
        }

        .settings-button:hover {
          background: #eee;
        }

        .dashboard-grid {
          display: grid;
          grid-template-columns: 300px 1fr;
          grid-template-rows: auto 1fr auto;
          gap: 1.5rem;
          height: 100%;
        }

        .categories-panel {
          grid-column: 1;
          grid-row: 1 / span 2;
        }

        .trends-panel {
          grid-column: 2;
          grid-row: 1;
        }

        .progress-panel {
          grid-column: 2;
          grid-row: 2;
        }

        .controls-panel {
          grid-column: 1 / span 2;
          grid-row: 3;
        }

        @media (max-width: 1200px) {
          .dashboard-grid {
            grid-template-columns: 1fr;
            grid-template-rows: auto auto auto auto;
          }

          .categories-panel,
          .trends-panel,
          .progress-panel,
          .controls-panel {
            grid-column: 1;
          }

          .categories-panel {
            grid-row: 1;
          }

          .trends-panel {
            grid-row: 2;
          }

          .progress-panel {
            grid-row: 3;
          }

          .controls-panel {
            grid-row: 4;
          }
        }
      `}</style>
    </div>
  );
};
