import * as React from 'react';
import styles from './AnalysisPage.module.scss';

export const AnalysisPage: React.FC = () => {
  return (
    <div className={styles.analysisPage}>
      <div className={styles.editorToolbar}>
        <button className={styles.toolbarButton}>Generate Report</button>
        <button className={styles.toolbarButton}>Export Analysis</button>
        <button className={styles.toolbarButton}>Settings</button>
      </div>
      <div className={styles.analysisPageContent}>
        <div className={styles.analysisSection}>
          <h2>Story Analysis</h2>
          <div className={styles.metricsGrid}>
            <div className={styles.metricItem}>
              <div className={styles.metricContent}>
                <span className={styles.metricValue}>85%</span>
                <span className={styles.metricLabel}>Plot Coherence</span>
              </div>
            </div>
            <div className={styles.metricItem}>
              <div className={styles.metricContent}>
                <span className={styles.metricValue}>12</span>
                <span className={styles.metricLabel}>Major Plot Points</span>
              </div>
            </div>
            <div className={styles.metricItem}>
              <div className={styles.metricContent}>
                <span className={styles.metricValue}>8</span>
                <span className={styles.metricLabel}>Character Arcs</span>
              </div>
            </div>
            <div className={styles.metricItem}>
              <div className={styles.metricContent}>
                <span className={styles.metricValue}>24</span>
                <span className={styles.metricLabel}>Key Scenes</span>
              </div>
            </div>
          </div>
        </div>

        <div className={styles.analysisSection}>
          <h2>Writing Style</h2>
          <div className={styles.progressContainer}>
            <div className={styles.progressHeader}>
              <span>Dialogue vs. Description</span>
              <span>65%</span>
            </div>
            <div className={styles.progressTrack}>
              <div
                className={styles.progressBarFill}
                style={{ width: '65%' }}
              />
            </div>
          </div>
          <div className={styles.progressContainer}>
            <div className={styles.progressHeader}>
              <span>Show vs. Tell</span>
              <span>75%</span>
            </div>
            <div className={styles.progressTrack}>
              <div
                className={styles.progressBarFill}
                style={{ width: '75%' }}
              />
            </div>
          </div>
          <div className={styles.progressContainer}>
            <div className={styles.progressHeader}>
              <span>Pacing</span>
              <span>80%</span>
            </div>
            <div className={styles.progressTrack}>
              <div
                className={styles.progressBarFill}
                style={{ width: '80%' }}
              />
            </div>
          </div>
        </div>

        <div className={styles.analysisSection}>
          <h2>Character Analysis</h2>
          <div className={styles.characterList}>
            <div className={styles.characterItem}>
              <div className={styles.characterInfo}>
                <span className={styles.characterName}>John Smith</span>
                <div className={styles.characterStats}>
                  <span>Scenes: 24</span>
                  <span>Dialogue: 156</span>
                  <span>Arc: Complete</span>
                </div>
              </div>
            </div>
            <div className={styles.characterItem}>
              <div className={styles.characterInfo}>
                <span className={styles.characterName}>Sarah Johnson</span>
                <div className={styles.characterStats}>
                  <span>Scenes: 18</span>
                  <span>Dialogue: 124</span>
                  <span>Arc: In Progress</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className={styles.analysisSection}>
          <h2>Suggestions</h2>
          <div className={styles.suggestionsList}>
            <div
              className={`${styles.suggestionItem} ${styles.suggestionImprovement}`}
            >
              <div>
                <strong>Consider adding more character development</strong>
                <p>Sarah's motivation could be clearer in Chapter 3.</p>
              </div>
            </div>
            <div
              className={`${styles.suggestionItem} ${styles.suggestionWarning}`}
            >
              <div>
                <strong>Pacing slows in the middle</strong>
                <p>The middle section of Chapter 4 might need more action.</p>
              </div>
            </div>
            <div
              className={`${styles.suggestionItem} ${styles.suggestionInfo}`}
            >
              <div>
                <strong>Strong dialogue patterns</strong>
                <p>Character voices are distinct and consistent.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
