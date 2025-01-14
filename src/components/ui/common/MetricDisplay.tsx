import React from 'react';
import { MaterialIcon } from '../MaterialIcon';

interface MetricDisplayProps {
  label: string;
  value: number | string;
  icon?: string;
}

export const MetricDisplay: React.FC<MetricDisplayProps> = ({
  label,
  value,
  icon,
}) => {
  const displayValue =
    typeof value === 'number' ? value.toLocaleString() : value;

  return (
    <div className="metric-display">
      <div className="metric-content">
        {icon && <MaterialIcon name={icon} className="metric-icon" />}
        <div className="metric-info">
          <div className="metric-value">{displayValue}</div>
          <div className="metric-label">{label}</div>
        </div>
      </div>
    </div>
  );
};
