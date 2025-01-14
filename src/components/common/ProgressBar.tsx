import clsx from 'clsx';
import React from 'react';
import styles from './ProgressBar.module.scss';

export interface ProgressBarProps {
  progress: number;
  status?: 'default' | 'success' | 'error';
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
  className?: string;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
  progress,
  status = 'default',
  size = 'md',
  showLabel = false,
  className
}) => {
  const percentage = Math.min(Math.max(progress, 0), 100);

  return (
    <div className={clsx(styles.container, className)}>
      {showLabel && (
        <div className={styles.label}>
          <span>{percentage}%</span>
        </div>
      )}
      <div
        role="progressbar"
        aria-valuenow={percentage}
        aria-valuemin={0}
        aria-valuemax={100}
        className={clsx(styles.progressBar, styles[size], styles[status])}
      >
        <div
          className={styles.fill}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
};
