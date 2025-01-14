import { NovoCard, NovoText } from 'novo-elements';
import React from 'react';
import styles from './NarrativeAnalysis.module.scss';

interface Setting {
  name: string;
  description: string;
  significance: string;
}

interface NarrativeAnalysisProps {
  settings: Setting[];
  synopsis: string;
  content: string;
}

export const NarrativeAnalysis: React.FC<NarrativeAnalysisProps> = ({
  settings,
  synopsis,
  content,
}) => {
  const analyzeNarrativeStructure = () => {
    const sentences = content.split(/[.!?]+/).filter(Boolean);

    return {
      exposition: sentences.slice(0, Math.floor(sentences.length * 0.3)),
      development: sentences.slice(
        Math.floor(sentences.length * 0.3),
        Math.floor(sentences.length * 0.7)
      ),
      resolution: sentences.slice(Math.floor(sentences.length * 0.7)),
    };
  };

  const analyzeDialogue = () => {
    const dialogueLines = content.match(/"[^"]+"/g) || [];
    return {
      count: dialogueLines.length,
      examples: dialogueLines.slice(0, 3),
    };
  };

  const structure = analyzeNarrativeStructure();
  const dialogue = analyzeDialogue();

  return (
    <div className={styles.section}>
      <NovoText size="lg" className={styles.sectionTitle}>
        Narrative Analysis
      </NovoText>

      <div className={styles.synopsis}>
        <NovoText size="md" bold>
          Synopsis
        </NovoText>
        <NovoText>{synopsis}</NovoText>
      </div>

      <div className={styles.structure}>
        <NovoText size="md" bold>
          Narrative Structure
        </NovoText>
        <NovoCard className={styles.structureCard}>
          <div className={styles.structureSection}>
            <NovoText size="sm" bold>
              Exposition
            </NovoText>
            <NovoText size="sm">{structure.exposition.join(' ')}</NovoText>
          </div>
          <div className={styles.structureSection}>
            <NovoText size="sm" bold>
              Development
            </NovoText>
            <NovoText size="sm">{structure.development.join(' ')}</NovoText>
          </div>
          <div className={styles.structureSection}>
            <NovoText size="sm" bold>
              Resolution
            </NovoText>
            <NovoText size="sm">{structure.resolution.join(' ')}</NovoText>
          </div>
        </NovoCard>
      </div>

      <div className={styles.dialogue}>
        <NovoText size="md" bold>
          Dialogue Analysis
        </NovoText>
        <NovoText>
          Contains {dialogue.count} lines of dialogue, showing character
          interactions and development.
        </NovoText>
        <div className={styles.dialogueExamples}>
          {dialogue.examples.map((line, index) => (
            <div key={index} className={styles.dialogueLine}>
              <NovoText size="sm">{line}</NovoText>
            </div>
          ))}
        </div>
      </div>

      <div className={styles.settings}>
        <NovoText size="md" bold>
          Setting Analysis
        </NovoText>
        <div className={styles.settingsList}>
          {settings.map((setting, index) => (
            <div key={index} className={styles.settingItem}>
              <div>
                <NovoText size="sm" bold className={styles.settingName}>
                  {setting.name}
                </NovoText>
                <NovoText size="sm" className={styles.settingDescription}>
                  {setting.description}
                </NovoText>
                <NovoText size="sm" className={styles.settingSignificance}>
                  Significance: {setting.significance}
                </NovoText>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
