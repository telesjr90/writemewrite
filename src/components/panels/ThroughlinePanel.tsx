import React, { useCallback } from 'react';
import { useCharacterStore } from '../../store/characterStore';
import useThroughlineStore from '../../store/throughlineStore';
import { NarrativeArc, ThroughlineAnalysis } from '../../types/throughline';
import { ThroughlineAnalysisContainer } from '../containers/ThroughlineAnalysisContainer';

export const ThroughlinePanel: React.FC = () => {
  const {
    throughlines,
    selectedThroughlineId,
    analyzing,
    error,
    addThroughline,
    updateThroughline,
  } = useThroughlineStore();

  const { characters } = useCharacterStore();

  // Convert legacy throughlines to new format
  const convertToAnalysis = useCallback((): ThroughlineAnalysis => {
    const arcs: NarrativeArc[] = throughlines.map(t => ({
      id: t.id,
      title: t.title,
      description: t.description,
      type: t.type === 'main' ? 'main_plot' : 'subplot',
      storyPoints: t.points.map(p => ({
        id: p.id,
        title: p.title,
        description: p.description,
        timestamp: p.position * Date.now(), // Convert position to timestamp
        type: 'scene',
        characters: p.characters,
        emotionalTone: {
          primary: {
            name: 'Neutral',
            category: 'joy',
            value: 0.5,
          },
          intensity: 0.5,
          valence: 0,
          arousal: 0.5,
        },
        themes: [],
        conflicts: [],
      })),
      characters: t.characters,
      themes: [],
      conflicts: [],
      emotionalProgression: [],
      subplots: [],
    }));

    return {
      arcs,
      globalThemes: [],
      version: '1.0.0',
      lastUpdated: Date.now(),
      metadata: new Map(),
    };
  }, [throughlines]);

  // Convert new format back to legacy format for store updates
  const handleAnalysisUpdate = useCallback(
    (analysis: ThroughlineAnalysis) => {
      analysis.arcs.forEach(arc => {
        const throughline = {
          id: arc.id,
          type: arc.type === 'main_plot' ? 'main' : 'overall',
          title: arc.title,
          description: arc.description,
          points: arc.storyPoints.map(p => ({
            id: p.id,
            title: p.title,
            description: p.description,
            position: p.timestamp / Date.now(), // Convert timestamp back to position
            type: arc.type === 'main_plot' ? 'main' : 'overall',
            connections: [],
            characters: p.characters,
          })),
          characters: arc.characters,
        };

        if (throughlines.find(t => t.id === arc.id)) {
          updateThroughline(arc.id, throughline);
        } else {
          addThroughline(throughline);
        }
      });
    },
    [throughlines, updateThroughline, addThroughline]
  );

  return (
    <div className="h-full">
      {error && (
        <div className="rounded-md bg-red-50 p-4 text-red-700">{error}</div>
      )}

      <ThroughlineAnalysisContainer
        initialAnalysis={convertToAnalysis()}
        availableCharacters={characters.map(c => ({ id: c.id, name: c.name }))}
        wsEndpoint={`${
          window.location.protocol === 'https:' ? 'wss:' : 'ws:'
        }//${window.location.host}/api/throughline-analysis`}
      />
    </div>
  );
};
