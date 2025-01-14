import { Box } from '@mui/material';
import React, { useMemo } from 'react';
import { ForceGraph2D } from 'react-force-graph';
import { Visualization, VisualizationData } from './Visualization';

interface Character {
  id: string;
  name: string;
  importance: number;
}

interface Relationship {
  source: string;
  target: string;
  strength: number;
}

interface CharacterNetworkData extends VisualizationData {
  data: {
    characters: Character[];
    relationships: Relationship[];
  };
}

interface CharacterNetworkProps {
  data: CharacterNetworkData;
  isLoading?: boolean;
  error?: string;
}

export const CharacterNetwork: React.FC<CharacterNetworkProps> = ({
  data,
  isLoading = false,
  error,
}) => {
  const graphData = useMemo(() => ({
    nodes: data.data.characters.map(char => ({
      id: char.id,
      name: char.name,
      val: char.importance,
    })),
    links: data.data.relationships.map(rel => ({
      source: rel.source,
      target: rel.target,
      value: rel.strength,
    })),
  }), [data]);

  return (
    <Visualization
      data={data}
      type="character-network"
      title="Character Relationship Network"
      description="Visualization of character relationships and their interactions"
      isLoading={isLoading}
      error={error}
    >
      <Box
        sx={{
          height: 400,
          width: '100%',
          '& canvas': {
            borderRadius: 1,
          },
        }}
      >
        <ForceGraph2D
          graphData={graphData}
          nodeLabel="name"
          nodeRelSize={6}
          nodeVal={node => node.val}
          linkWidth={link => (link.value || 1) * 2}
          linkColor={() => '#999'}
          nodeColor={() => '#1976d2'}
          backgroundColor="#ffffff"
        />
      </Box>
    </Visualization>
  );
};

export default CharacterNetwork;
