import React, { useCallback, useState } from 'react';
import { useAnalysisWebSocket } from '../../hooks/useAnalysisWebSocket';
import { Character, Relationship } from '../../types/analysis';
import { CharacterNetwork } from '../visualization/CharacterNetwork';
import { CharacterTimeline } from '../visualization/CharacterTimeline';
import { CharacterMetrics } from '../visualization/CharacterMetrics';
import { logger } from '../../logging/config';

interface AnalysisControllerProps {
  websocketUrl: string;
}

export const AnalysisController: React.FC<AnalysisControllerProps> = ({
  websocketUrl
}) => {
  const [characters, setCharacters] = useState<Character[]>([]);
  const [relationships, setRelationships] = useState<Relationship[]>([]);
  const [events, setEvents] = useState<any[]>([]);
  const [selectedCharacterId, setSelectedCharacterId] = useState<string | null>(null);

  const handleCharacterUpdate = useCallback((newCharacters: Character[]) => {
    setCharacters(prevCharacters => {
      // Merge new characters with existing ones, updating if they already exist
      const characterMap = new Map(prevCharacters.map(char => [char.id, char]));
      newCharacters.forEach(char => characterMap.set(char.id, char));
      return Array.from(characterMap.values());
    });
  }, []);

  const handleRelationshipUpdate = useCallback((newRelationships: Relationship[]) => {
    setRelationships(prevRelationships => {
      // Merge new relationships with existing ones, updating if they already exist
      const relationshipMap = new Map(prevRelationships.map(rel => [rel.id, rel]));
      newRelationships.forEach(rel => relationshipMap.set(rel.id, rel));
      return Array.from(relationshipMap.values());
    });
  }, []);

  const handleEventUpdate = useCallback((newEvents: any[]) => {
    setEvents(prevEvents => {
      // Merge new events with existing ones, updating if they already exist
      const eventMap = new Map(prevEvents.map(event => [event.id, event]));
      newEvents.forEach(event => eventMap.set(event.id, event));
      return Array.from(eventMap.values());
    });
  }, []);

  const { isConnected, isProcessing, error, requestAnalysis } = useAnalysisWebSocket({
    url: websocketUrl,
    onCharacterUpdate: handleCharacterUpdate,
    onRelationshipUpdate: handleRelationshipUpdate,
    onEventUpdate: handleEventUpdate
  });

  const handleCharacterSelect = useCallback((characterId: string) => {
    setSelectedCharacterId(characterId);
  }, []);

  const handleAnalysisRequest = useCallback((text: string) => {
    try {
      requestAnalysis(text);
    } catch (err) {
      logger.error('Failed to request analysis', { error: err });
    }
  }, [requestAnalysis]);

  // Show loading state when processing updates
  if (isProcessing) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <div className="spinner mb-4" />
          <p className="text-gray-600">Processing analysis updates...</p>
        </div>
      </div>
    );
  }

  // Show error state
  if (error) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center text-error">
          <p className="mb-2">Error: {error.message}</p>
          <button 
            className="btn btn-error"
            onClick={() => window.location.reload()}
          >
            Reload Page
          </button>
        </div>
      </div>
    );
  }

  // Show disconnected state
  if (!isConnected) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <p className="text-warning mb-4">Disconnected from analysis service</p>
          <p className="text-sm text-gray-600">Attempting to reconnect...</p>
        </div>
      </div>
    );
  }

  const selectedCharacter = selectedCharacterId 
    ? characters.find(char => char.id === selectedCharacterId)
    : null;

  return (
    <div className="analysis-controller grid grid-cols-1 md:grid-cols-2 gap-4 p-4">
      {/* Character Network */}
      <div className="col-span-1 md:col-span-2">
        <CharacterNetwork
          characters={characters}
          relationships={relationships}
          onCharacterSelect={handleCharacterSelect}
          selectedCharacterId={selectedCharacterId}
        />
      </div>

      {/* Character Timeline */}
      <div className="col-span-1 md:col-span-2">
        <CharacterTimeline
          characters={characters}
          events={events}
          selectedCharacterId={selectedCharacterId}
        />
      </div>

      {/* Character Metrics */}
      {selectedCharacter && (
        <div className="col-span-1">
          <CharacterMetrics
            character={selectedCharacter}
            metrics={selectedCharacter.metrics || []}
          />
        </div>
      )}

      {/* Analysis Controls */}
      <div className="col-span-1 md:col-span-2">
        <div className="card bg-base-200 p-4">
          <h3 className="text-lg font-semibold mb-4">Analysis Controls</h3>
          <textarea
            className="textarea textarea-bordered w-full mb-4"
            placeholder="Enter text to analyze..."
            rows={4}
            onChange={(e) => handleAnalysisRequest(e.target.value)}
          />
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">
              {characters.length} characters, {relationships.length} relationships
            </span>
            <button
              className="btn btn-primary"
              onClick={() => handleAnalysisRequest('')}
              disabled={isProcessing}
            >
              Clear Analysis
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}; 