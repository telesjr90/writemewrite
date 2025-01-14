import { Card, Grid, Typography } from '@mui/material';
import React from 'react';
import { useNarrativeAnalysis } from '../../hooks/useNarrativeAnalysis';
import { NarrativeAnalysisResult } from '../../types/narrative';
import ConflictAnalysis from './ConflictAnalysis';
import PacingMetrics from './PacingMetrics';
import PlotStructure from './PlotStructure';
import StoryArcs from './StoryArcs';

interface NarrativeAnalysisProps {
  data: NarrativeAnalysisResult;
}

export const NarrativeAnalysis: React.FC<NarrativeAnalysisProps> = ({
  data,
}) => {
  const {
    selectedPlotPoint,
    setSelectedPlotPoint,
    selectedArc,
    setSelectedArc,
    selectedConflict,
    setSelectedConflict,
    plotStructure,
    arcProgress,
    conflictIntensity,
    pacingMetrics,
  } = useNarrativeAnalysis(data);

  return (
    <Grid container spacing={3}>
      <Grid item xs={12}>
        <Typography variant="h4" gutterBottom>
          Narrative Analysis
        </Typography>
      </Grid>

      <Grid item xs={12} md={6}>
        <Card>
          <PlotStructure
            plotStructure={plotStructure}
            selectedPoint={selectedPlotPoint}
            onSelectPoint={setSelectedPlotPoint}
          />
        </Card>
      </Grid>

      <Grid item xs={12} md={6}>
        <Card>
          <StoryArcs
            arcs={data.storyArcs}
            progress={arcProgress}
            selectedArc={selectedArc}
            onSelectArc={setSelectedArc}
          />
        </Card>
      </Grid>

      <Grid item xs={12} md={6}>
        <Card>
          <ConflictAnalysis
            conflicts={data.conflicts}
            intensity={conflictIntensity}
            selectedConflict={selectedConflict}
            onSelectConflict={setSelectedConflict}
          />
        </Card>
      </Grid>

      <Grid item xs={12} md={6}>
        <Card>
          <PacingMetrics metrics={pacingMetrics} pacing={data.metrics.pacing} />
        </Card>
      </Grid>
    </Grid>
  );
};
