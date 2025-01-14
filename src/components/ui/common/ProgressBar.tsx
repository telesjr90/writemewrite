import React from 'react';

interface ProgressBarProps {
  value: number;
  label: string;
  color?: string;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
  value,
  label,
  color = 'var(--color-info)',
}) => {
  const percentage = Math.min(Math.max(value, 0), 100);

  return (
    <div className="progress-bar-container">
      <div className="progress-bar-label">
        <span className="progress-bar-text">{label}</span>
        <span className="progress-bar-value">{percentage}%</span>
      </div>
      <div className="progress-bar">
        <div
          className="progress-bar-fill"
          style={{
            width: `${percentage}%`,
            backgroundColor: color,
          }}
        />
      </div>
    </div>
  );
};
