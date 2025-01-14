import { NovoIcon, NovoList, NovoListItem, NovoText } from 'novo-elements';
import { DomainAntiPattern, DomainPattern } from '../../types/domain';
import styles from './DomainPatternList.module.scss';

interface DomainPatternListProps {
  patterns: DomainPattern[];
  antiPatterns: DomainAntiPattern[];
}

export const DomainPatternList = ({
  patterns,
  antiPatterns,
}: DomainPatternListProps): JSX.Element => {
  return (
    <div className={styles.container}>
      <div className={styles.section}>
        <NovoText heading size="md" className={styles.sectionTitle}>
          Detected Patterns
        </NovoText>
        <NovoList>
          {patterns.map(pattern => (
            <NovoListItem key={pattern.id}>
              <NovoIcon name="check_circle" color="success" />
              <div>
                <NovoText bold>{pattern.name}</NovoText>
                <NovoText>{pattern.description}</NovoText>
              </div>
            </NovoListItem>
          ))}
        </NovoList>
      </div>

      <div className={styles.section}>
        <NovoText heading size="md" className={styles.sectionTitle}>
          Anti-Patterns
        </NovoText>
        <NovoList>
          {antiPatterns.map(pattern => (
            <NovoListItem key={pattern.id}>
              <NovoIcon name="warning" color="warning" />
              <div>
                <NovoText bold>{pattern.name}</NovoText>
                <NovoText>{pattern.description}</NovoText>
                <NovoText color="info" className={styles.remediation}>
                  Remediation: {pattern.remediation}
                </NovoText>
              </div>
            </NovoListItem>
          ))}
        </NovoList>
      </div>
    </div>
  );
};
