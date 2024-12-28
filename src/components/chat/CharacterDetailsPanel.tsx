import React from 'react';
import type { Character } from '../../types';

interface CharacterDetailsPanelProps {
    character: Character;
    onClose?: () => void;
}

export const CharacterDetailsPanel = ({
    character,
    onClose
}: CharacterDetailsPanelProps) => {
    const attributePercentage = (value: number) => `${(value * 100).toFixed(0)}%`;

    return (
        <div className="bg-white rounded-lg shadow-lg p-4 max-w-md">
            <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold">{character.name}</h3>
                {onClose && (
                    <button
                        onClick={onClose}
                        className="text-gray-500 hover:text-gray-700"
                        aria-label="Close character details"
                    >
                        ×
                    </button>
                )}
            </div>

            <div className="space-y-4">
                <div>
                    <p className="text-sm text-gray-500">{character.type}</p>
                    {character.description && (
                        <p className="mt-2 text-sm">{character.description}</p>
                    )}
                </div>

                <div>
                    <h4 className="font-medium mb-2">Attributes</h4>
                    <div className="space-y-2">
                        {Object.entries(character.attributes).map(([key, value]) => (
                            <div key={key} className="flex items-center">
                                <span className="text-sm capitalize w-24">{key}:</span>
                                <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                                    <div
                                        className="h-full bg-blue-500 rounded-full"
                                        style={{ width: attributePercentage(value) }}
                                    />
                                </div>
                                <span className="text-xs text-gray-500 ml-2">
                                    {attributePercentage(value)}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>

                <div>
                    <h4 className="font-medium mb-2">Character Arc</h4>
                    <div className="text-sm">
                        <div className="flex justify-between text-gray-500 mb-1">
                            <span>{character.arc.startingPoint}</span>
                            <span>{character.arc.endingPoint}</span>
                        </div>
                        <div className="space-y-1">
                            {character.arc.progression.map((point, index) => (
                                <div
                                    key={index}
                                    className="p-2 bg-gray-50 rounded text-sm"
                                >
                                    {point}
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                <div>
                    <h4 className="font-medium mb-2">Relationships</h4>
                    <div className="space-y-2">
                        {character.relationships.map((rel) => (
                            <div
                                key={rel.characterId}
                                className="flex items-center justify-between p-2 bg-gray-50 rounded"
                            >
                                <span className="text-sm">{rel.type}</span>
                                <div className="flex items-center">
                                    <div className="w-16 h-1 bg-gray-200 rounded-full overflow-hidden mr-2">
                                        <div
                                            className="h-full bg-blue-500 rounded-full"
                                            style={{ width: attributePercentage(rel.strength) }}
                                        />
                                    </div>
                                    <span className="text-xs text-gray-500">
                                        {attributePercentage(rel.strength)}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}; 