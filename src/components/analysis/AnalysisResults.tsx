import React from 'react';
import { Box, Typography, Grid, LinearProgress } from '@mui/material';
import { styled } from '@mui/material/styles';
import { Card } from '../common/Card';

export interface AnalysisMetric {
  label: string;
  value: number;
  description?: string;
}

export interface AnalysisSuggestion {
  type: string;
  message: string;
  severity: 'info' | 'warning' | 'error';
}

export interface AnalysisResultsData {
  metrics: AnalysisMetric[];
  suggestions: AnalysisSuggestion[];
  summary: string;
}

interface AnalysisResultsProps {
  data: AnalysisResultsData;
}

const StyledMetricCard = styled(Card)(({ theme }) => ({
  height: '100%',
  '& .MuiCardContent-root': {
    height: '100%',
    display: 'flex',
    flexDirection: 'column',
    gap: theme.spacing(2)
  }
}));

const MetricValue = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: theme.spacing(1),
  '& .MuiTypography-root': {
    fontWeight: 500
  }
}));

const StyledProgress = styled(LinearProgress)(({ theme }) => ({
  height: 8,
  borderRadius: 4,
  backgroundColor: theme.palette.grey[200],
  '& .MuiLinearProgress-bar': {
    borderRadius: 4
  }
}));

const SuggestionBox = styled(Box, {
  shouldForwardProp: prop => prop !== 'severity'
})<{ severity: AnalysisSuggestion['severity'] }>(({ theme, severity }) => ({
  padding: theme.spacing(2),
  borderRadius: theme.shape.borderRadius,
  backgroundColor: 
    severity === 'error' 
      ? theme.palette.error.light 
      : severity === 'warning'
      ? theme.palette.warning.light
      : theme.palette.info.light,
  color: 
    severity === 'error'
      ? theme.palette.error.dark
      : severity === 'warning'
      ? theme.palette.warning.dark
      : theme.palette.info.dark
}));

export const AnalysisResults: React.FC<AnalysisResultsProps> = ({ data }) => {
  return (
    <Box>
      <Typography variant="h6" gutterBottom>
        Analysis Results
      </Typography>

      <Box sx={{ mb: 4 }}>
        <Typography variant="subtitle1" gutterBottom>
          Summary
        </Typography>
        <Card>
          <Typography>{data.summary}</Typography>
        </Card>
      </Box>

      <Typography variant="subtitle1" gutterBottom>
        Metrics
      </Typography>
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {data.metrics.map((metric, index) => (
          <Grid item xs={12} sm={6} md={4} key={index}>
            <StyledMetricCard>
              <Typography variant="subtitle2" gutterBottom>
                {metric.label}
              </Typography>
              <MetricValue>
                <Typography variant="body1">
                  {(metric.value * 100).toFixed(1)}%
                </Typography>
                <StyledProgress
                  variant="determinate"
                  value={metric.value * 100}
                  sx={{ flex: 1 }}
                />
              </MetricValue>
              {metric.description && (
                <Typography variant="body2" color="text.secondary">
                  {metric.description}
                </Typography>
              )}
            </StyledMetricCard>
          </Grid>
        ))}
      </Grid>

      {data.suggestions.length > 0 && (
        <>
          <Typography variant="subtitle1" gutterBottom>
            Suggestions
          </Typography>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {data.suggestions.map((suggestion, index) => (
              <SuggestionBox key={index} severity={suggestion.severity}>
                <Typography variant="subtitle2" gutterBottom>
                  {suggestion.type}
                </Typography>
                <Typography variant="body2">{suggestion.message}</Typography>
              </SuggestionBox>
            ))}
          </Box>
        </>
      )}
    </Box>
  );
}; 