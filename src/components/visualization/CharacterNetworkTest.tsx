import React, { useState } from 'react';
import { Box, Typography, Paper } from '@mui/material';
import { CharacterNetwork, Character } from './CharacterNetwork';

// Sample characters extracted from prologue.txt
const sampleCharacters: Character[] = [
  {
    id: '1',
    name: 'Dad',
    type: 'protagonist',
    traits: ['caring', 'playful', 'storyteller'],
    relationships: [
      { targetId: '2', type: 'parent', strength: 1.0 },
      { targetId: '3', type: 'spouse', strength: 0.8 }
    ]
  },
  {
    id: '2',
    name: 'Perroxian Kid',
    type: 'supporting',
    traits: ['curious', 'demanding', 'playful'],
    relationships: [
      { targetId: '1', type: 'child', strength: 1.0 },
      { targetId: '4', type: 'child', strength: 1.0 },
      { targetId: '5', type: 'child', strength: 1.0 }
    ]
  },
  {
    id: '3',
    name: 'Golden Retriever Wife',
    type: 'supporting',
    traits: ['family-oriented'],
    relationships: [
      { targetId: '1', type: 'spouse', strength: 0.8 }
    ]
  },
  {
    id: '4',
    name: 'Witch 1',
    type: 'supporting',
    traits: ['magical'],
    relationships: [
      { targetId: '2', type: 'parent', strength: 0.9 }
    ]
  },
  {
    id: '5',
    name: 'Witch 2',
    type: 'supporting',
    traits: ['magical'],
    relationships: [
      { targetId: '2', type: 'parent', strength: 0.9 }
    ]
  }
];

export const CharacterNetworkTest: React.FC = () => {
  const [selectedCharacter, setSelectedCharacter] = useState<Character | null>(null);

  return (
    <Box p={3}>
      <Typography variant="h4" gutterBottom>
        Character Network Test
      </Typography>
      <Paper elevation={3} sx={{ p: 2, mb: 2 }}>
        <Typography variant="body1">
          This is a test visualization of character relationships from the prologue.txt file.
          Click on any character node to see their details.
        </Typography>
      </Paper>
      
      <CharacterNetwork
        characters={sampleCharacters}
        onCharacterSelect={setSelectedCharacter}
        height={600}
      />

      {selectedCharacter && (
        <Paper elevation={3} sx={{ p: 2, mt: 2 }}>
          <Typography variant="h6" gutterBottom>
            Selected Character: {selectedCharacter.name}
          </Typography>
          <Typography variant="body1">
            Type: {selectedCharacter.type}
          </Typography>
          <Typography variant="body1">
            Traits: {selectedCharacter.traits.join(', ')}
          </Typography>
          <Typography variant="body1">
            Relationships: {selectedCharacter.relationships.length}
          </Typography>
        </Paper>
      )}
    </Box>
  );
}; 