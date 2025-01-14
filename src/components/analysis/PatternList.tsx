import classNames from 'classnames';
import { DomainPattern } from '../../types/domain';
import styles from './PatternList.module.scss';

interface PatternListProps {
  patterns: DomainPattern[];
  selectedPatternId?: string | null;
  onPatternSelect?: (patternId: string) => void;
  className?: string;
}

export const PatternList = ({
  patterns,
  selectedPatternId,
  onPatternSelect,
  className = '',
}: PatternListProps): JSX.Element => {
  const getPatternSeverityClass = (confidence: number) => {
    if (confidence >= 0.8) return styles.highSeverity;
    if (confidence >= 0.6) return styles.mediumSeverity;
    return styles.lowSeverity;
  };

  const getPatternIcon = (type: string) => {
    switch (type.toLowerCase()) {
      case 'cyclic_dependency':
        return (
          <svg
            className={styles.icon}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
            />
          </svg>
        );
      case 'hub':
        return (
          <svg
            className={styles.icon}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 4v1m6 11h2m-6 0h-2v4m0-11v-4m0 0h4m-4 0H8m12 0a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
        );
      default:
        return (
          <svg
            className={styles.icon}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
            />
          </svg>
        );
    }
  };

  return (
    <div className={classNames(styles.container, className)}>
      <h3 className={styles.title}>Detected Patterns</h3>
      {patterns.length === 0 ? (
        <div className={styles.emptyState}>No patterns detected</div>
      ) : (
        <div className={styles.patternList}>
          {patterns.map(pattern => (
            <div
              key={pattern.id}
              className={classNames(
                styles.patternItem,
                selectedPatternId === pattern.id && styles.selected,
                pattern.affected_domains.length > 0
                  ? styles.hasAffectedDomains
                  : styles.noAffectedDomains
              )}
              onClick={() => {
                if (pattern.affected_domains.length > 0) {
                  onPatternSelect?.(pattern.id);
                }
              }}
            >
              <div className={styles.patternContent}>
                <div
                  className={classNames(
                    styles.iconContainer,
                    getPatternSeverityClass(pattern.confidence)
                  )}
                >
                  {getPatternIcon(pattern.type)}
                </div>
                <div className={styles.patternDetails}>
                  <div className={styles.patternHeader}>
                    <p className={styles.patternName}>{pattern.name}</p>
                    <span
                      className={classNames(
                        styles.confidenceBadge,
                        getPatternSeverityClass(pattern.confidence)
                      )}
                    >
                      {Math.round(pattern.confidence * 100)}% confidence
                    </span>
                  </div>
                  <p className={styles.patternDescription}>
                    {pattern.description}
                  </p>
                  {pattern.affected_domains.length > 0 && (
                    <div className={styles.domainTags}>
                      {pattern.affected_domains.slice(0, 3).map(domain => (
                        <span key={domain} className={styles.domainTag}>
                          {domain}
                        </span>
                      ))}
                      {pattern.affected_domains.length > 3 && (
                        <span className={styles.domainTag}>
                          +{pattern.affected_domains.length - 3} more
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
