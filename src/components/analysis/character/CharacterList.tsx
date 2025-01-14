import React from 'react';
import { FiHeart, FiStar, FiTarget, FiUser, FiUsers } from 'react-icons/fi';
import { Character, CharacterRole } from '../../../types';

interface CharacterListProps {
  characters: Character[];
  onCharacterSelect?: (character: Character) => void;
}

export const CharacterList: React.FC<CharacterListProps> = ({
  characters,
  onCharacterSelect
}) => {
  const getRoleIcon = (role: CharacterRole) => {
    switch (role) {
      case 'protagonist':
        return <FiStar className="role-icon protagonist" />;
      case 'antagonist':
        return <FiTarget className="role-icon antagonist" />;
      case 'supporting':
        return <FiUsers className="role-icon supporting" />;
      default:
        return <FiUser className="role-icon" />;
    }
  };

  const getRelationshipIcon = (type: string) => {
    switch (type) {
      case 'friend':
        return <FiHeart className="relationship-icon friend" />;
      case 'enemy':
        return <FiTarget className="relationship-icon enemy" />;
      case 'mentor':
        return <FiStar className="relationship-icon mentor" />;
      case 'family':
        return <FiUsers className="relationship-icon family" />;
      default:
        return null;
    }
  };

  return (
    <div className="character-list">
      {characters.map(character => (
        <div
          key={character.name}
          className="character-card"
          onClick={() => onCharacterSelect?.(character)}
        >
          <div className="character-header">
            {getRoleIcon(character.role)}
            <h3>{character.name}</h3>
          </div>

          <div className="character-traits">
            {character.traits.map(trait => (
              <div key={trait.trait} className="trait-badge">
                <span>{trait.trait}</span>
                <div className="confidence-bar">
                  <div
                    className="confidence-fill"
                    style={{ width: `${trait.confidence * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          {character.relationships.length > 0 && (
            <div className="character-relationships">
              <h4>Relationships</h4>
              <div className="relationship-list">
                {character.relationships.map(rel => (
                  <div key={rel.characterId} className="relationship-item">
                    {getRelationshipIcon(rel.type)}
                    <span>{rel.characterId}</span>
                    <div className="strength-bar">
                      <div
                        className="strength-fill"
                        style={{ width: `${rel.strength * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {character.arc.startingPoint && (
            <div className="character-arc">
              <h4>Character Arc</h4>
              <p className="arc-point">Start: {character.arc.startingPoint}</p>
              <p className="arc-point">End: {character.arc.endingPoint}</p>
            </div>
          )}
        </div>
      ))}
    </div>
  );
};
