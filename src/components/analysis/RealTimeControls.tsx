import React, { useCallback, useEffect, useState } from 'react';
import { MemoryStats } from '../../services/optimization/MemoryManager';

export interface AnalysisStatus {
  isRunning: boolean;
  currentTask: string;
  progress: number;
  memoryStats: MemoryStats;
}

interface RealTimeControlsProps {
  status: AnalysisStatus;
  onStart: () => void;
  onPause: () => void;
  onResume: () => void;
  onStop: () => void;
  onOptimize: () => void;
}

export const RealTimeControls: React.FC<RealTimeControlsProps> = ({
  status,
  onStart,
  onPause,
  onResume,
  onStop,
  onOptimize,
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [showMemoryWarning, setShowMemoryWarning] = useState(false);

  useEffect(() => {
    // Check memory usage and show warning if needed
    const memoryUsagePercent =
      (status.memoryStats.heapUsed / status.memoryStats.heapTotal) * 100;
    setShowMemoryWarning(memoryUsagePercent > 80);
  }, [status.memoryStats]);

  const formatBytes = useCallback((bytes: number): string => {
    const units = ['B', 'KB', 'MB', 'GB'];
    let value = bytes;
    let unitIndex = 0;

    while (value >= 1024 && unitIndex < units.length - 1) {
      value /= 1024;
      unitIndex++;
    }

    return `${value.toFixed(1)} ${units[unitIndex]}`;
  }, []);

  const formatProgress = useCallback((progress: number): string => {
    return `${Math.round(progress * 100)}%`;
  }, []);

  return (
    <div className={`real-time-controls ${isExpanded ? 'expanded' : ''}`}>
      <div
        className="controls-header"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="status-indicator">
          <span
            className={`status-dot ${status.isRunning ? 'active' : ''}`}
            title={status.isRunning ? 'Running' : 'Stopped'}
          />
          <span className="status-text">
            {status.isRunning ? 'Analysis Running' : 'Analysis Stopped'}
          </span>
        </div>
        <button className="expand-button">{isExpanded ? '▼' : '▲'}</button>
      </div>

      {isExpanded && (
        <div className="controls-content">
          <div className="task-info">
            <div className="current-task">
              <span className="label">Current Task:</span>
              <span className="value">{status.currentTask}</span>
            </div>
            <div className="progress-bar">
              <div
                className="progress-fill"
                style={{ width: `${status.progress * 100}%` }}
              />
              <span className="progress-text">
                {formatProgress(status.progress)}
              </span>
            </div>
          </div>

          <div className="memory-stats">
            <div className="memory-usage">
              <span className="label">Memory Usage:</span>
              <span className="value">
                {formatBytes(status.memoryStats.heapUsed)} /{' '}
                {formatBytes(status.memoryStats.heapTotal)}
              </span>
            </div>
            {showMemoryWarning && (
              <div className="memory-warning">
                High memory usage detected!
                <button
                  className="optimize-button warning"
                  onClick={onOptimize}
                >
                  Optimize Now
                </button>
              </div>
            )}
          </div>

          <div className="control-buttons">
            {!status.isRunning ? (
              <button className="control-button start" onClick={onStart}>
                Start Analysis
              </button>
            ) : (
              <>
                <button className="control-button pause" onClick={onPause}>
                  Pause
                </button>
                <button className="control-button stop" onClick={onStop}>
                  Stop
                </button>
              </>
            )}
            <button className="control-button optimize" onClick={onOptimize}>
              Optimize Memory
            </button>
          </div>
        </div>
      )}

      <style jsx>{`
        .real-time-controls {
          background: #fff;
          border-radius: 8px;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
          overflow: hidden;
        }

        .controls-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 1rem;
          background: #f8f9fa;
          cursor: pointer;
        }

        .status-indicator {
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .status-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: #95a5a6;
        }

        .status-dot.active {
          background: #2ecc71;
          animation: pulse 2s infinite;
        }

        .status-text {
          font-weight: 500;
          color: #2c3e50;
        }

        .expand-button {
          background: none;
          border: none;
          color: #7f8c8d;
          cursor: pointer;
          font-size: 1.2rem;
        }

        .controls-content {
          padding: 1rem;
          border-top: 1px solid #eee;
        }

        .task-info {
          margin-bottom: 1rem;
        }

        .current-task {
          display: flex;
          justify-content: space-between;
          margin-bottom: 0.5rem;
        }

        .progress-bar {
          height: 4px;
          background: #eee;
          border-radius: 2px;
          position: relative;
          margin-bottom: 1rem;
        }

        .progress-fill {
          height: 100%;
          background: #3498db;
          border-radius: 2px;
          transition: width 0.3s ease;
        }

        .progress-text {
          position: absolute;
          right: 0;
          top: -1.5rem;
          font-size: 0.8rem;
          color: #7f8c8d;
        }

        .memory-stats {
          margin-bottom: 1rem;
        }

        .memory-usage {
          display: flex;
          justify-content: space-between;
          margin-bottom: 0.5rem;
        }

        .memory-warning {
          background: #fff3cd;
          color: #856404;
          padding: 0.5rem;
          border-radius: 4px;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .control-buttons {
          display: flex;
          gap: 0.5rem;
        }

        .control-button {
          flex: 1;
          padding: 0.5rem;
          border: none;
          border-radius: 4px;
          font-weight: 500;
          cursor: pointer;
          transition: background-color 0.2s;
        }

        .control-button.start {
          background: #2ecc71;
          color: white;
        }

        .control-button.pause {
          background: #f1c40f;
          color: white;
        }

        .control-button.stop {
          background: #e74c3c;
          color: white;
        }

        .control-button.optimize {
          background: #3498db;
          color: white;
        }

        .optimize-button.warning {
          background: #f1c40f;
          color: #856404;
          border: none;
          padding: 0.25rem 0.5rem;
          border-radius: 4px;
          cursor: pointer;
        }

        .label {
          color: #7f8c8d;
        }

        .value {
          font-weight: 500;
          color: #2c3e50;
        }

        @keyframes pulse {
          0% {
            transform: scale(1);
            opacity: 1;
          }
          50% {
            transform: scale(1.2);
            opacity: 0.8;
          }
          100% {
            transform: scale(1);
            opacity: 1;
          }
        }
      `}</style>
    </div>
  );
};
