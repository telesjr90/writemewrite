import React, { useCallback, useEffect, useRef } from 'react';
import cytoscape from 'cytoscape';
import { performanceMonitor } from '../../performance/monitor';
import { logger } from '../../logging/config';
import { useOptimizedState } from '../../hooks/useOptimizedState';

interface CharacterNetworkProps {
  characters: Character[];
  onSelect?: (characterId: string) => void;
  onRelationshipUpdate?: (relationships: Relationship[]) => void;
}

interface Character {
  id: string;
  name: string;
  archetype?: string;
  relationships?: Relationship[];
}

interface Relationship {
  source: string;
  target: string;
  strength: number;
  type: string;
}

interface NetworkState {
  searchTerm: string;
  zoom: number;
  selectedCharacter: string | null;
  graphData: {
    nodes: any[];
    edges: any[];
    archetypes: Record<string, string>;
    relationships: Relationship[];
  };
}

export const CharacterNetwork: React.FC<CharacterNetworkProps> = ({
  characters,
  onSelect,
  onRelationshipUpdate
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const cy = useRef<cytoscape.Core | null>(null);

  const { state, queueUpdate, updateImmediate } = useOptimizedState<NetworkState>(
    {
      searchTerm: '',
      zoom: 1,
      selectedCharacter: null,
      graphData: {
        nodes: [],
        edges: [],
        archetypes: {},
        relationships: []
      }
    },
    {
      name: 'character-network',
      batchDelay: 100, // Batch updates every 100ms
      memoizeSelector: (state) => ({
        ...state,
        filteredNodes: state.searchTerm
          ? state.graphData.nodes.filter(node =>
              node.data.name.toLowerCase().includes(state.searchTerm.toLowerCase())
            )
          : state.graphData.nodes
      })
    }
  );

  const analyzeRelationshipStrength = useCallback((characters: Character[]) => {
    performanceMonitor.startMeasurement('analyze-relationships');
    
    const relationships = characters.flatMap(char => 
      (char.relationships || []).map(rel => ({
        source: char.id,
        target: rel.target,
        strength: rel.strength,
        type: rel.type
      }))
    );

    performanceMonitor.endMeasurement('analyze-relationships');
    return relationships;
  }, []);

  const detectArchetypes = useCallback((characters: Character[]) => {
    performanceMonitor.startMeasurement('detect-archetypes');
    
    const archetypes = characters.reduce((acc, char) => ({
      ...acc,
      [char.id]: char.archetype || 'unknown'
    }), {});

    performanceMonitor.endMeasurement('detect-archetypes');
    return archetypes;
  }, []);

  const generateGraphData = useCallback((
    relationships: Relationship[],
    archetypes: Record<string, string>
  ) => {
    performanceMonitor.startMeasurement('generate-graph-data');

    const nodes = characters.map(char => ({
      data: {
        id: char.id,
        name: char.name,
        archetype: archetypes[char.id]
      }
    }));

    const edges = relationships.map(rel => ({
      data: {
        source: rel.source,
        target: rel.target,
        strength: rel.strength,
        type: rel.type
      }
    }));

    performanceMonitor.endMeasurement('generate-graph-data');
    return { nodes, edges };
  }, [characters]);

  const updateNetwork = useCallback(() => {
    const relationships = analyzeRelationshipStrength(characters);
    const archetypes = detectArchetypes(characters);
    const { nodes, edges } = generateGraphData(relationships, archetypes);

    queueUpdate({
      graphData: {
        nodes,
        edges,
        archetypes,
        relationships
      }
    });

    onRelationshipUpdate?.(relationships);
  }, [characters, analyzeRelationshipStrength, detectArchetypes, generateGraphData, queueUpdate, onRelationshipUpdate]);

  useEffect(() => {
    if (!containerRef.current) return;

    cy.current = cytoscape({
      container: containerRef.current,
      elements: [],
      style: [
        {
          selector: 'node',
          style: {
            'background-color': '#666',
            'label': 'data(name)'
          }
        },
        {
          selector: 'edge',
          style: {
            'width': 'data(strength)',
            'line-color': '#999'
          }
        }
      ],
      layout: {
        name: 'cose',
        animate: true,
        animationDuration: 500,
        nodeDimensionsIncludeLabels: true
      }
    });

    cy.current.on('tap', 'node', (event) => {
      const node = event.target;
      updateImmediate({ selectedCharacter: node.id() });
      onSelect?.(node.id());
    });

    cy.current.on('zoom', () => {
      queueUpdate({ zoom: cy.current?.zoom() || 1 });
    });

    return () => {
      cy.current?.destroy();
      cy.current = null;
    };
  }, [updateImmediate, queueUpdate, onSelect]);

  useEffect(() => {
    updateNetwork();
  }, [updateNetwork]);

  useEffect(() => {
    if (!cy.current) return;

    cy.current.json({ elements: [...state.graphData.nodes, ...state.graphData.edges] });
    cy.current.layout({
      name: 'cose',
      animate: true,
      animationDuration: 500,
      nodeDimensionsIncludeLabels: true
    }).run();
  }, [state.graphData]);

  const handleSearchChange = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    queueUpdate({ searchTerm: event.target.value });
  }, [queueUpdate]);

  const handleZoomIn = useCallback(() => {
    cy.current?.zoom(cy.current.zoom() * 1.2);
  }, []);

  const handleZoomOut = useCallback(() => {
    cy.current?.zoom(cy.current.zoom() / 1.2);
  }, []);

  const handleFitView = useCallback(() => {
    cy.current?.fit();
  }, []);

  const handleResetLayout = useCallback(() => {
    cy.current?.layout({
      name: 'cose',
      animate: true,
      animationDuration: 500,
      nodeDimensionsIncludeLabels: true
    }).run();
  }, []);

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center gap-4 p-4 border-b">
        <input
          type="text"
          placeholder="Search characters..."
          value={state.searchTerm}
          onChange={handleSearchChange}
          className="px-3 py-2 border rounded"
        />
        <div className="flex items-center gap-2">
          <button onClick={handleZoomIn} className="p-2 hover:bg-gray-100 rounded">
            Zoom In
          </button>
          <button onClick={handleZoomOut} className="p-2 hover:bg-gray-100 rounded">
            Zoom Out
          </button>
          <button onClick={handleFitView} className="p-2 hover:bg-gray-100 rounded">
            Fit View
          </button>
          <button onClick={handleResetLayout} className="p-2 hover:bg-gray-100 rounded">
            Reset Layout
          </button>
        </div>
      </div>
      <div ref={containerRef} className="flex-1" />
    </div>
  );
}; 