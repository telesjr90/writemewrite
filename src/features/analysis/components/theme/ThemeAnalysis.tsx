import { Box, Grid, Paper, Typography } from '@mui/material';
import { useThemeAnalysis } from '../../hooks/useThemeAnalysis';
import { ThemeAnalysisResult } from '../../types';
import { MotifAnalysis } from './MotifAnalysis';
import { SymbolismAnalysis } from './SymbolismAnalysis';
import { ThemeDetail } from './ThemeDetail';
import { ThemeDistribution } from './ThemeDistribution';
import { ThemeList } from './ThemeList';
import { ThemeOccurrenceTimeline } from './ThemeOccurrenceTimeline';

interface ThemeAnalysisProps {
  data: ThemeAnalysisResult;
}

const ThemeAnalysis = ({ data }: ThemeAnalysisProps) => {
  const {
    selectedTheme,
    setSelectedTheme,
    selectedMotif,
    setSelectedMotif,
    selectedSymbol,
    setSelectedSymbol,
    themeOccurrences,
    themeDistribution,
    motifFrequency,
    symbolContexts,
  } = useThemeAnalysis(data);

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Theme Analysis
      </Typography>

      <Grid container spacing={3}>
        {/* Theme List */}
        <Grid item xs={12} md={3}>
          <Paper sx={{ p: 2, height: '100%' }}>
            <ThemeList
              themes={data.themes}
              selectedId={selectedTheme?.id}
              onSelect={setSelectedTheme}
            />
          </Paper>
        </Grid>

        {/* Theme Details and Visualizations */}
        <Grid item xs={12} md={9}>
          <Grid container spacing={3}>
            {/* Theme Details */}
            <Grid item xs={12}>
              <Paper sx={{ p: 2 }}>
                {selectedTheme ? (
                  <ThemeDetail
                    theme={selectedTheme}
                    occurrences={themeOccurrences}
                  />
                ) : (
                  <Typography>Select a theme to view details</Typography>
                )}
              </Paper>
            </Grid>

            {/* Theme Distribution */}
            <Grid item xs={12} md={6}>
              <Paper sx={{ p: 2 }}>
                <Typography variant="h6" gutterBottom>
                  Theme Distribution
                </Typography>
                <ThemeDistribution data={themeDistribution} />
              </Paper>
            </Grid>

            {/* Theme Timeline */}
            <Grid item xs={12} md={6}>
              <Paper sx={{ p: 2 }}>
                <Typography variant="h6" gutterBottom>
                  Theme Occurrences
                </Typography>
                <ThemeOccurrenceTimeline
                  occurrences={themeOccurrences}
                  selectedThemeId={selectedTheme?.id}
                />
              </Paper>
            </Grid>

            {/* Motif Analysis */}
            <Grid item xs={12} md={6}>
              <Paper sx={{ p: 2 }}>
                <Typography variant="h6" gutterBottom>
                  Motifs
                </Typography>
                <MotifAnalysis
                  motifs={data.motifs}
                  frequency={motifFrequency}
                  selectedMotif={selectedMotif}
                  onSelectMotif={setSelectedMotif}
                />
              </Paper>
            </Grid>

            {/* Symbolism Analysis */}
            <Grid item xs={12} md={6}>
              <Paper sx={{ p: 2 }}>
                <Typography variant="h6" gutterBottom>
                  Symbolism
                </Typography>
                <SymbolismAnalysis
                  symbols={data.symbolism}
                  contexts={symbolContexts}
                  selectedSymbol={selectedSymbol}
                  onSelectSymbol={setSelectedSymbol}
                />
              </Paper>
            </Grid>
          </Grid>
        </Grid>
      </Grid>
    </Box>
  );
};

export default ThemeAnalysis;
