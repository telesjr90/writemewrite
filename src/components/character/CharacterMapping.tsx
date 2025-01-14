import React, { useState } from 'react';
import { useCharacterMapping } from '../../hooks/useCharacterMapping';
import { CharacterEditor } from './CharacterEditor';
import { CharacterNetwork } from './CharacterNetwork';

export const CharacterMapping: React.FC = () => {
  const { loading, error } = useCharacterMapping();
  const [selectedCharacterId, setSelectedCharacterId] = useState<string | null>(
    null
  );
  const [selectedRelationship, setSelectedRelationship] = useState<{
    sourceId: string;
    targetId: string;
  } | null>(null);

  const handleCharacterSelect = (characterId: string) => {
    setSelectedCharacterId(characterId);
    setSelectedRelationship(null);
  };

  const handleRelationshipSelect = (sourceId: string, targetId: string) => {
    setSelectedRelationship({ sourceId, targetId });
    setSelectedCharacterId(null);
  };

  const handleCloseEditor = () => {
    setSelectedCharacterId(null);
    setSelectedRelationship(null);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-lg">Loading character mapping...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-lg text-red-500">Error: {error}</div>
      </div>
    );
  }

  return (
    <div className="flex h-full">
      <div className="flex-1 relative">
        <CharacterNetwork
          onCharacterSelect={handleCharacterSelect}
          onRelationshipSelect={handleRelationshipSelect}
        />
      </div>
      {(selectedCharacterId || selectedRelationship) && (
        <div className="w-96 border-l bg-white shadow-lg overflow-y-auto">
          <CharacterEditor
            characterId={
              selectedCharacterId || selectedRelationship?.sourceId || null
            }
            onClose={handleCloseEditor}
          />
        </div>
      )}
    </div>
  );
};
