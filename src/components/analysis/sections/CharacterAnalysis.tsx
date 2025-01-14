import { NovoIcon, NovoText } from 'novo-elements';
import React from 'react';
import styles from './CharacterAnalysis.module.scss';

interface Character {
  name: string;
  role: string;
  traits: string[];
}

interface CharacterAnalysisProps {
  characters: Character[];
  content: string;
}

export const CharacterAnalysis: React.FC<CharacterAnalysisProps> = ({
  characters,
  content,
}) => {
  // Helper function to find character mentions in content
  const findCharacterMentions = (name: string): string[] => {
    const sentences = content.split(/[.!?]+/);
    return sentences
      .filter(sentence => sentence.toLowerCase().includes(name.toLowerCase()))
      .map(sentence => sentence.trim())
      .filter(Boolean);
  };

  // Helper function to analyze character's role in the scene
  const analyzeCharacterRole = (character: Character): string => {
    const mentions = findCharacterMentions(character.name);
    const mentionCount = mentions.length;

    if (mentionCount === 0) {
      return 'Not present in this scene';
    }

    switch (character.role.toLowerCase()) {
      case 'protagonist':
        return `Central character with ${mentionCount} mentions, driving the scene's action`;
      case 'antagonist':
        return `Creates conflict or tension with ${mentionCount} appearances`;
      case 'supporting':
        return `Provides support or context with ${mentionCount} interactions`;
      default:
        return `Appears ${mentionCount} times in the scene`;
    }
  };

  return (
    <div className={styles.section}>
      <NovoText size="lg" className={styles.sectionTitle}>
        Character Analysis
      </NovoText>

      <div className={styles.characterList}>
        {characters.map((character, index) => (
          <div key={index} className={styles.characterItem}>
            <div className={styles.characterContent}>
              <div className={styles.characterHeader}>
                <NovoText size="md" bold className={styles.characterName}>
                  {character.name}
                </NovoText>
                <NovoText
                  size="sm"
                  color="info"
                  className={styles.characterRole}
                >
                  {character.role}
                </NovoText>
              </div>

              <div className={styles.traits}>
                {character.traits.map((trait, i) => (
                  <span key={i} className={styles.trait}>
                    <NovoIcon name="check" size="sm" />
                    <NovoText size="sm">{trait}</NovoText>
                  </span>
                ))}
              </div>

              <NovoText className={styles.analysis}>
                {analyzeCharacterRole(character)}
              </NovoText>

              <div className={styles.mentions}>
                {findCharacterMentions(character.name).map((mention, i) => (
                  <NovoText key={i} size="sm" className={styles.mention}>
                    "{mention}"
                  </NovoText>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
