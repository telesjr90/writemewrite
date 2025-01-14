import React from 'react';
import { Character } from '../../types/analysis';
import styles from './CharacterAnalysis.module.scss';

interface CharacterListProps {
  characters: Character[];
  selectedCharacter: Character | null;
  onCharacterSelect: (character: Character) => void;
}

export const CharacterList: React.FC<CharacterListProps> = ({
  characters,
  selectedCharacter,
  onCharacterSelect,
}) => {
  return (
    <ul className={styles.characterList}>
      {characters.map(character => (
        <li
          key={character.id}
          className={`${styles.characterItem} ${
            selectedCharacter?.id === character.id ? styles.selected : ''
          }`}
          onClick={() => onCharacterSelect(character)}
        >
          <h3>{character.name}</h3>
          <div className={styles.characterRole}>{character.role}</div>
        </li>
      ))}
    </ul>
  );
};
