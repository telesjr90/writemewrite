import { Box, Paper, Tab, Tabs } from '@mui/material';
import React, { useMemo } from 'react';
import useCharacterStore from '../../store/characterStore';
import {
  CharacterRelationshipAnalysis,
  EditOperation,
} from '../../types/characterRelationships';
import { CharacterRelationshipBuilder } from '../muse/CharacterRelationshipBuilder';
import { CharacterRelationshipGraph } from '../muse/CharacterRelationshipGraph';
import CharacterDetails from './CharacterDetails';

const CharacterPanel: React.FC = () => {
  const { characters, relationships, selectedCharacterId, updateRelationship } =
    useCharacterStore();
  const [activeTab, setActiveTab] = React.useState(0);

  const analysis: CharacterRelationshipAnalysis = useMemo(
    () => ({
      characters,
      relationships,
      version: '1.0',
      lastUpdated: Date.now(),
    }),
    [characters, relationships]
  );

  const handleEdit = (operation: EditOperation) => {
    updateRelationship(operation);
  };

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setActiveTab(newValue);
  };

  return (
    <Box
      className="character-panel"
      sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}
    >
      <Tabs
        value={activeTab}
        onChange={handleTabChange}
        sx={{ borderBottom: 1, borderColor: 'divider' }}
      >
        <Tab label="Details" />
        <Tab label="Relationships" />
      </Tabs>

      <Box sx={{ flex: 1, overflow: 'auto', p: 2 }}>
        {activeTab === 0 ? (
          <CharacterDetails />
        ) : (
          <Paper sx={{ height: '100%', p: 2 }}>
            <Box sx={{ height: '60%', mb: 2 }}>
              <CharacterRelationshipGraph
                analysis={analysis}
                onNodeSelect={id =>
                  updateRelationship({
                    type: 'select',
                    target: 'character',
                    id,
                    timestamp: Date.now(),
                  })
                }
                onGraphUpdate={positions => {
                  // Handle position updates if needed
                }}
              />
            </Box>
            <Box sx={{ height: '40%', overflow: 'auto' }}>
              <CharacterRelationshipBuilder
                characters={characters}
                relationships={relationships}
                selectedCharacterId={selectedCharacterId}
                onEdit={handleEdit}
              />
            </Box>
          </Paper>
        )}
      </Box>
    </Box>
  );
};

export default CharacterPanel;
