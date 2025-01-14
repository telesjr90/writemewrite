import { useCallback, useMemo, useState } from 'react';
import {
  Character,
  CharacterAnalysisResult,
  CharacterArc,
  Relationship,
} from '../types';

interface UseCharacterAnalysisResult {
  selectedCharacter: Character | null;
  setSelectedCharacter: (character: Character | null) => void;
  updateCharacterTrait: (
    characterId: string,
    trait: string,
    value: string
  ) => void;
  relationships: Relationship[];
  arcs: CharacterArc[];
}

export const useCharacterAnalysis = (
  data: CharacterAnalysisResult
): UseCharacterAnalysisResult => {
  const [selectedCharacter, setSelectedCharacter] = useState<Character | null>(
    null
  );

  // Filter relationships for selected character
  const relationships = useMemo(() => {
    if (!selectedCharacter) return data.relationships;
    return data.relationships.filter(
      rel =>
        rel.source === selectedCharacter.id ||
        rel.target === selectedCharacter.id
    );
  }, [data.relationships, selectedCharacter]);

  // Filter arcs for selected character
  const arcs = useMemo(() => {
    if (!selectedCharacter) return data.arcs;
    return data.arcs.filter(arc => arc.characterId === selectedCharacter.id);
  }, [data.arcs, selectedCharacter]);

  // Update character trait
  const updateCharacterTrait = useCallback(
    (characterId: string, trait: string, value: string) => {
      const character = data.characters.find(c => c.id === characterId);
      if (!character) return;

      // Update character in state
      const updatedCharacter = {
        ...character,
        [trait]: value,
      };

      // If this is the selected character, update it
      if (selectedCharacter?.id === characterId) {
        setSelectedCharacter(updatedCharacter);
      }
    },
    [data.characters, selectedCharacter]
  );

  return {
    selectedCharacter,
    setSelectedCharacter,
    updateCharacterTrait,
    relationships,
    arcs,
  };
};
