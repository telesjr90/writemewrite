import React from 'react';
import { Character } from '../../types';

interface CharacterListItemProps {
  character: Character;
  isSelected: boolean;
  onClick: () => void;
}

export const CharacterListItem: React.FC<CharacterListItemProps> = ({
  character,
  isSelected,
  onClick
}) => {
  return (
    <div
      className={`character-list-item ${isSelected ? 'selected' : ''}`}
      onClick={onClick}
      data-testid="character-list-item"
    >
      <div className="character-info">
        <h3 className="character-name">{character.name}</h3>
        <p className="character-role">{character.role}</p>
      </div>
      <p className="character-description">{character.description}</p>
    </div>
  );
};
