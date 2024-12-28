import type { CharacterNode } from '../../types/character';
import type { CharacterTrait, Relationship } from '../../types/analysis';

interface AnalysisMessageProps {
  detectedEntities: {
    characters: CharacterNode[];
    traits: CharacterTrait[];
    relationships: Relationship[];
  };
  onConfirm: (confirmed: boolean) => void;
}

export function AnalysisMessage({ detectedEntities, onConfirm }: AnalysisMessageProps) {
  const { characters, traits, relationships } = detectedEntities;

  return (
    <div className="analysis-message">
      <div className="characters-section">
        {characters.length > 0 ? (
          characters.map((character) => (
            <div key={character.id} className="character-item">
              <h3>{character.name}</h3>
              <p>{character.type}</p>
            </div>
          ))
        ) : (
          <p>No characters detected</p>
        )}
      </div>

      <div className="traits-section">
        {traits.length > 0 ? (
          traits.map((trait, index) => (
            <div key={index} className="trait-item">
              <h3>{trait.name}</h3>
              <p>{trait.category}</p>
              <p>{Math.round(trait.confidence * 100)}%</p>
            </div>
          ))
        ) : (
          <p>No traits detected</p>
        )}
      </div>

      <div className="relationships-section">
        {relationships.length > 0 ? (
          relationships.map((relationship, index) => (
            <div key={index} className="relationship-item">
              <p>{relationship.type}</p>
              <p>{Math.round(relationship.strength * 100)}%</p>
            </div>
          ))
        ) : (
          <p>No relationships detected</p>
        )}
      </div>

      <div className="action-buttons">
        <button onClick={() => onConfirm(true)}>Confirm</button>
        <button onClick={() => onConfirm(false)}>Reject</button>
      </div>
    </div>
  );
} 