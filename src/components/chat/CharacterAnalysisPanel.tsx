import React from 'react';
import { CharacterRelationships } from './CharacterRelationships';
import { CharacterDetailsPanel } from './CharacterDetailsPanel';
import { RelationshipDetails } from './RelationshipDetails';
import { useCharacterVisualization } from '../../hooks/useCharacterVisualization';
import type { Character, Relationship } from '../../types';

interface CharacterAnalysisPanelProps {
    characters: Character[];
}

export const CharacterAnalysisPanel = ({
    characters
}: CharacterAnalysisPanelProps) => {
    const {
        selectedCharacter,
        selectedRelationship,
        selectCharacter,
        selectRelationship,
        clearSelection
    } = useCharacterVisualization();

    return (
        <div className="flex flex-col space-y-4">
            <div className="relative h-[400px] bg-white rounded-lg shadow-sm p-4">
                <CharacterRelationships
                    characters={characters}
                    onNodeClick={selectCharacter}
                    onRelationshipClick={selectRelationship}
                />
            </div>

            {selectedCharacter && (
                <div className="relative">
                    <CharacterDetailsPanel
                        character={selectedCharacter}
                        onClose={clearSelection}
                    />
                </div>
            )}

            {selectedRelationship && (
                <div className="relative">
                    <RelationshipDetails
                        source={selectedRelationship.source}
                        target={selectedRelationship.target}
                        relationship={selectedRelationship.source.relationships.find(
                            (r: Relationship) => r.characterId === selectedRelationship.target.id
                        )!}
                        onClose={clearSelection}
                    />
                </div>
            )}
        </div>
    );
}; 