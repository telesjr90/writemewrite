import React from 'react';
import { useProgressTracking } from '../hooks/useProgressTracking';

export const ProgressDashboard: React.FC = () => {
  const { report, updateTaskProgress } = useProgressTracking();

  return (
    <div className="progress-dashboard">
      <h1>Project Progress</h1>
      <div className="progress-report">
        <pre>{report}</pre>
      </div>
      {/* Add interactive controls here */}
    </div>
  );
}; 