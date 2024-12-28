import React from 'react';
import type { Character, Relationship } from '../../types';

interface RelationshipDetailsProps {
    source: Character;
    target: Character;
    relationship: Relationship;
    onClose?: () => void;
}

export const RelationshipDetails = ({
    source,
    target,
    relationship,
    onClose
}: RelationshipDetailsProps): JSX.Element => {
    return (
        <div className="p-4 bg-white rounded-lg shadow-lg">
            <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold">Relationship Details</h3>
                {onClose && (
                    <button
                        onClick={onClose}
                        className="text-gray-500 hover:text-gray-700"
                        aria-label="Close details"
                    >
                        ×
                    </button>
                )}
            </div>
            
            <div className="space-y-4">
                <div className="flex justify-between">
                    <div>
                        <h4 className="font-medium">{source.name}</h4>
                        <p className="text-sm text-gray-500">{source.type}</p>
                    </div>
                    <div className="text-center">
                        <span className="text-sm font-medium px-2 py-1 bg-blue-100 rounded">
                            {relationship.type}
                        </span>
                        <div className="text-xs text-gray-500 mt-1">
                            Strength: {(relationship.strength * 100).toFixed(0)}%
                        </div>
                    </div>
                    <div className="text-right">
                        <h4 className="font-medium">{target.name}</h4>
                        <p className="text-sm text-gray-500">{target.type}</p>
                    </div>
                </div>
                
                {relationship.description && (
                    <div className="mt-4">
                        <h4 className="font-medium mb-2">Description</h4>
                        <p className="text-sm text-gray-700">{relationship.description}</p>
                    </div>
                )}
            </div>
        </div>
    );
}; 