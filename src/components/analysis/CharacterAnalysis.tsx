import React, { useState } from 'react';
import { useCharacterDetection } from '../../hooks/useCharacterDetection';
import { Character } from '../../types/analysis';
import styles from './CharacterAnalysis.module.scss';
import { CharacterDetail } from './CharacterDetail';
import { CharacterList } from './CharacterList';
import { CharacterRelationshipGraph } from './CharacterRelationshipGraph';

export const CharacterAnalysis: React.FC = () => {
  const [selectedCharacter, setSelectedCharacter] = useState<Character | null>(
    null
  );
  const { characters, relationships } = useCharacterDetection();

  const handleCharacterSelect = (character: Character) => {
    setSelectedCharacter(character);
  };

  return (
    <div className={styles.container}>
      <div
        className={`${styles.listContainer} ${
          selectedCharacter ? styles.withDetail : ''
        }`}
      >
        <CharacterList
          characters={characters}
          selectedCharacter={selectedCharacter}
          onCharacterSelect={handleCharacterSelect}
        />
      </div>

      {selectedCharacter && (
        <div className={styles.detailContainer}>
          <CharacterDetail character={selectedCharacter} />
        </div>
      )}

      <div className={styles.graphContainer}>
        <CharacterRelationshipGraph
          characters={characters}
          relationships={relationships}
          selectedCharacter={selectedCharacter}
          onCharacterSelect={handleCharacterSelect}
        />
      </div>
    </div>
  );
};
