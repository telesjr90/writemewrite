import classNames from 'classnames';
import React from 'react';
import { Theme } from '../../services/analysis/contentAnalysis';
import styles from './ThemeAnalysis.module.scss';

interface ThemeAnalysisProps {
  themes: Theme[];
  onThemeSelect?: (theme: Theme | null) => void;
}

export const ThemeAnalysis: React.FC<ThemeAnalysisProps> = ({
  themes,
  onThemeSelect,
}) => {
  const [selectedTheme, setSelectedTheme] = React.useState<string | null>(null);

  const handleThemeSelect = (theme: Theme) => {
    const newSelectedTheme = selectedTheme === theme.name ? null : theme.name;
    setSelectedTheme(newSelectedTheme);
    onThemeSelect?.(newSelectedTheme ? theme : null);
  };

  const getSentimentClass = (strength: number): string => {
    if (strength >= 0.7) return styles.sentimentPositive;
    if (strength >= 0.4) return styles.sentimentNeutral;
    return styles.sentimentNegative;
  };

  if (themes.length === 0) {
    return (
      <div className={styles.container}>
        <div className={styles.section}>
          <h3>Themes</h3>
          <p>
            No themes detected yet. Themes will appear here as you develop your
            writing.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <section className={styles.metadataSection}>
        <h3>Theme Analysis</h3>
        <div className={styles.metadataGrid}>
          <div className={styles.metadataItem}>
            <label>Total Themes</label>
            <span>{themes.length}</span>
          </div>
          <div className={styles.metadataItem}>
            <label>Primary Theme</label>
            <span>{themes[0]?.name}</span>
          </div>
          <div className={styles.metadataItem}>
            <label>Average Strength</label>
            <span>
              {(
                (themes.reduce((acc, t) => acc + t.strength, 0) /
                  themes.length) *
                100
              ).toFixed(1)}
              %
            </span>
          </div>
        </div>
      </section>

      <section className={styles.themesSection}>
        <h3>Theme Details</h3>
        <div className={styles.themesGrid}>
          {themes.map(theme => (
            <div
              key={theme.name}
              className={classNames(styles.themeCard, {
                [styles.selected]: selectedTheme === theme.name,
              })}
              onClick={() => handleThemeSelect(theme)}
            >
              <div className={styles.themeHeader}>
                <h4>
                  {theme.name.charAt(0).toUpperCase() + theme.name.slice(1)}
                </h4>
                <span className={styles.confidence}>
                  {Math.round(theme.strength * 100)}%
                </span>
              </div>

              <div className={styles.themeStats}>
                <div className={styles.stat}>
                  <label>Occurrences</label>
                  <span>{theme.paragraphs.length}</span>
                </div>
                <div className={styles.stat}>
                  <label>Keywords</label>
                  <span>{theme.keywords.length}</span>
                </div>
              </div>

              <div className={styles.contextSection}>
                <h5>Context</h5>
                <ul>
                  {theme.paragraphs.slice(0, 3).map((paragraph, index) => (
                    <li
                      key={index}
                      className={getSentimentClass(theme.strength)}
                    >
                      {paragraph.substring(0, 100)}...
                    </li>
                  ))}
                </ul>
              </div>

              <div className={styles.relatedSection}>
                <h5>Related Keywords</h5>
                <div className={styles.relatedThemes}>
                  {theme.keywords.map((keyword, index) => (
                    <span key={index} className={styles.relatedTheme}>
                      {keyword}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className={styles.visualizationSection}>
        <div className={styles.chartContainer}>
          <h3>Theme Distribution</h3>
          {/* Add theme distribution visualization here */}
        </div>
        <div className={styles.chartContainer}>
          <h3>Theme Relationships</h3>
          {/* Add theme relationships visualization here */}
        </div>
      </section>
    </div>
  );
};
