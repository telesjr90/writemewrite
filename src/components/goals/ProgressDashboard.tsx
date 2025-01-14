import { Box, Container, Grid } from '@mui/material';
import React from 'react';
import { Achievements } from './Achievements';
import { MetricsDisplay } from './MetricsDisplay';
import { MetricsHistory } from './MetricsHistory';
import { MetricsSettings } from './MetricsSettings';
import { ProgressTracker } from './ProgressTracker';
import { WeeklyGoals } from './WeeklyGoals';
import { WritingReminders } from './WritingReminders';
import { WritingSession } from './WritingSession';

export const ProgressDashboard: React.FC = () => {
  return (
    <Container maxWidth="xl">
      <Box sx={{ py: 4 }}>
        <Grid container spacing={3}>
          {/* Current Session */}
          <Grid item xs={12} md={6}>
            <WritingSession />
          </Grid>

          {/* Progress Overview */}
          <Grid item xs={12} md={6}>
            <ProgressTracker />
          </Grid>

          {/* Metrics Display */}
          <Grid item xs={12} md={6}>
            <MetricsDisplay />
          </Grid>

          {/* Weekly Goals */}
          <Grid item xs={12} md={6}>
            <WeeklyGoals />
          </Grid>

          {/* Achievements */}
          <Grid item xs={12} md={6}>
            <Achievements />
          </Grid>

          {/* Writing Reminders */}
          <Grid item xs={12} md={6}>
            <WritingReminders />
          </Grid>

          {/* Metrics History */}
          <Grid item xs={12}>
            <MetricsHistory />
          </Grid>

          {/* Settings */}
          <Grid item xs={12}>
            <MetricsSettings />
          </Grid>
        </Grid>
      </Box>
    </Container>
  );
};
