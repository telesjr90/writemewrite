import { Box, Grid, Paper, Typography } from '@mui/material';
import { useCharacterAnalysis } from '../../hooks/useCharacterAnalysis';
import { CharacterAnalysisResult } from '../../types';
import {
  CharacterArcDisplay,
  CharacterGraph,
  CharacterList,
  CharacterRelationshipGraph,
  CharacterTimeline,
  CharacterTraitEditor,
} from './';

interface CharacterAnalysisProps {
  data: CharacterAnalysisResult;
}

const CharacterAnalysis = ({ data }: CharacterAnalysisProps) => {
  const {
    selectedCharacter,
    setSelectedCharacter,
    updateCharacterTrait,
    relationships,
    arcs,
  } = useCharacterAnalysis(data);

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Character Analysis
      </Typography>

      <Grid container spacing={3}>
        {/* Character List */}
        <Grid item xs={12} md={3}>
          <Paper sx={{ p: 2, height: '100%' }}>
            <CharacterList
              characters={data.characters}
              selectedId={selectedCharacter?.id}
              onSelect={setSelectedCharacter}
            />
          </Paper>
        </Grid>

        {/* Character Details and Traits */}
        <Grid item xs={12} md={9}>
          <Grid container spacing={3}>
            {/* Character Details */}
            <Grid item xs={12}>
              <Paper sx={{ p: 2 }}>
                {selectedCharacter ? (
                  <CharacterTraitEditor
                    character={selectedCharacter}
                    onUpdate={updateCharacterTrait}
                  />
                ) : (
                  <Typography>Select a character to view details</Typography>
                )}
              </Paper>
            </Grid>

            {/* Character Arc */}
            <Grid item xs={12} md={6}>
              <Paper sx={{ p: 2 }}>
                <Typography variant="h6" gutterBottom>
                  Character Arc
                </Typography>
                <CharacterArcDisplay
                  arcs={arcs}
                  selectedCharacterId={selectedCharacter?.id}
                />
              </Paper>
            </Grid>

            {/* Character Timeline */}
            <Grid item xs={12} md={6}>
              <Paper sx={{ p: 2 }}>
                <Typography variant="h6" gutterBottom>
                  Timeline
                </Typography>
                <CharacterTimeline
                  character={selectedCharacter}
                  arcs={arcs.filter(
                    arc => arc.characterId === selectedCharacter?.id
                  )}
                />
              </Paper>
            </Grid>

            {/* Relationship Graph */}
            <Grid item xs={12} md={6}>
              <Paper sx={{ p: 2 }}>
                <Typography variant="h6" gutterBottom>
                  Relationships
                </Typography>
                <CharacterRelationshipGraph
                  characters={data.characters}
                  relationships={relationships}
                  selectedCharacterId={selectedCharacter?.id}
                />
              </Paper>
            </Grid>

            {/* Character Network */}
            <Grid item xs={12} md={6}>
              <Paper sx={{ p: 2 }}>
                <Typography variant="h6" gutterBottom>
                  Character Network
                </Typography>
                <CharacterGraph
                  characters={data.characters}
                  relationships={relationships}
                  selectedCharacterId={selectedCharacter?.id}
                />
              </Paper>
            </Grid>
          </Grid>
        </Grid>
      </Grid>
    </Box>
  );
};

export default CharacterAnalysis;
