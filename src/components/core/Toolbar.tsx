import clsx from 'clsx';
import React from 'react';
import { IconButton } from '../common/IconButton';
import styles from './Toolbar.module.scss';

interface ToolbarProps {
  wordCount: number;
  readingTime: number;
  onAnalyze?: () => void;
  isAnalyzing?: boolean;
  onFocusMode?: () => void;
  isFocusMode?: boolean;
  className?: string;
}

export const Toolbar: React.FC<ToolbarProps> = ({
  wordCount,
  readingTime,
  onAnalyze,
  isAnalyzing,
  onFocusMode,
  isFocusMode,
  className
}) => {
  return (
    <div className={clsx(styles.toolbar, className)}>
      <div className={styles.leftSection}>
        <IconButton
          icon="📊"
          onClick={onAnalyze}
          disabled={isAnalyzing}
          title="Analyze text"
          aria-label="Analyze text"
        />
        <IconButton
          icon={isFocusMode ? "🔍" : "👁"}
          onClick={onFocusMode}
          title={isFocusMode ? "Exit focus mode" : "Enter focus mode"}
          aria-label={isFocusMode ? "Exit focus mode" : "Enter focus mode"}
        />
      </div>

      <div className={styles.rightSection}>
        <div className={styles.stats}>
          <span className={styles.stat}>
            {wordCount} words
          </span>
          <span className={styles.divider}>•</span>
          <span className={styles.stat}>
            {readingTime} min read
          </span>
        </div>
      </div>
    </div>
  );
};
