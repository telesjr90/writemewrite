import React from 'react';
import type { Character } from '../../types';
import { analyzeCharacterRelationships } from '../../utils/characterAnalysis';

interface CharacterRelationshipStatsProps {
    characters: Character[];
}

export const CharacterRelationshipStats = ({
    characters
}: CharacterRelationshipStatsProps) => {
    const analysis = analyzeCharacterRelationships(characters);

    return (
        <div className="bg-white rounded-lg shadow-sm p-4">
            <h3 className="text-lg font-semibold mb-4">Relationship Analysis</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <h4 className="font-medium mb-2">Central Characters</h4>
                    <ul className="space-y-1">
                        {analysis.centralCharacters.map(char => (
                            <li key={char.id} className="text-sm">
                                {char.name} ({char.relationships.length} connections)
                            </li>
                        ))}
                    </ul>
                </div>

                <div>
                    <h4 className="font-medium mb-2">Isolated Characters</h4>
                    <ul className="space-y-1">
                        {analysis.isolatedCharacters.map(char => (
                            <li key={char.id} className="text-sm">
                                {char.name}
                            </li>
                        ))}
                    </ul>
                </div>

                <div>
                    <h4 className="font-medium mb-2">Strongest Relationships</h4>
                    <ul className="space-y-1">
                        {analysis.strongestRelationships.map(({ source, target, relationship }) => (
                            <li key={`${source.id}-${target.id}`} className="text-sm">
                                {source.name} → {target.name} ({relationship.type}:{' '}
                                {(relationship.strength * 100).toFixed(0)}%)
                            </li>
                        ))}
                    </ul>
                </div>

                <div>
                    <h4 className="font-medium mb-2">Network Statistics</h4>
                    <div className="text-sm">
                        <p>Average Relationship Strength: {(analysis.averageRelationshipStrength * 100).toFixed(0)}%</p>
                        <p>Total Characters: {characters.length}</p>
                        <p>Total Relationships: {characters.reduce((sum, char) => sum + char.relationships.length, 0)}</p>
                    </div>
                </div>
            </div>
        </div>
    );
}; 