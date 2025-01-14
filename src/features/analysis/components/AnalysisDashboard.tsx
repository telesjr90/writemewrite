import { Box, CircularProgress, Container, Tab, Tabs } from '@mui/material';
import { useState } from 'react';
import { useAnalysis } from '../hooks/useAnalysis';
import { AnalysisType } from '../types';
import { CharacterAnalysis } from './character';
import { NarrativeAnalysis } from './narrative';
import { TextAnalysis } from './text';
import { ThemeAnalysis } from './theme';

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

const TabPanel = ({ children, value, index, ...other }: TabPanelProps) => (
  <div
    role="tabpanel"
    hidden={value !== index}
    id={`analysis-tabpanel-${index}`}
    aria-labelledby={`analysis-tab-${index}`}
    {...other}
  >
    {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
  </div>
);

const a11yProps = (index: number) => ({
  id: `analysis-tab-${index}`,
  'aria-controls': `analysis-tabpanel-${index}`,
});

const AnalysisDashboard = () => {
  const [activeTab, setActiveTab] = useState(0);
  const { results, loading, error } = useAnalysis();

  const handleTabChange = (_: React.SyntheticEvent, newValue: number) => {
    setActiveTab(newValue);
  };

  if (loading) {
    return (
      <Box
        display="flex"
        justifyContent="center"
        alignItems="center"
        minHeight="400px"
      >
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Box
        display="flex"
        justifyContent="center"
        alignItems="center"
        minHeight="400px"
        color="error.main"
      >
        {error.message}
      </Box>
    );
  }

  if (!results) {
    return (
      <Box
        display="flex"
        justifyContent="center"
        alignItems="center"
        minHeight="400px"
      >
        No analysis results available
      </Box>
    );
  }

  return (
    <Container maxWidth="xl">
      <Box sx={{ width: '100%' }}>
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs
            value={activeTab}
            onChange={handleTabChange}
            aria-label="analysis tabs"
            variant="scrollable"
            scrollButtons="auto"
          >
            <Tab label="Character Analysis" {...a11yProps(0)} />
            <Tab label="Theme Analysis" {...a11yProps(1)} />
            <Tab label="Text Analysis" {...a11yProps(2)} />
            <Tab label="Narrative Analysis" {...a11yProps(3)} />
          </Tabs>
        </Box>

        <TabPanel value={activeTab} index={0}>
          <CharacterAnalysis
            data={
              results.type === AnalysisType.Character
                ? results
                : {
                    type: AnalysisType.Character,
                    characters: [],
                    relationships: [],
                    arcs: [],
                  }
            }
          />
        </TabPanel>

        <TabPanel value={activeTab} index={1}>
          <ThemeAnalysis
            data={
              results.type === AnalysisType.Theme
                ? results
                : {
                    type: AnalysisType.Theme,
                    themes: [],
                    motifs: [],
                    symbolism: [],
                  }
            }
          />
        </TabPanel>

        <TabPanel value={activeTab} index={2}>
          <TextAnalysis
            data={
              results.type === AnalysisType.Text
                ? results
                : {
                    type: AnalysisType.Text,
                    metrics: {
                      wordCount: 0,
                      sentenceCount: 0,
                      paragraphCount: 0,
                      readabilityScore: 0,
                      averageWordLength: 0,
                      averageSentenceLength: 0,
                    },
                    sentiment: { overall: 0, byChapter: [] },
                    style: {
                      tone: '',
                      voice: '',
                      pacing: 0,
                      clarity: 0,
                      consistency: 0,
                    },
                  }
            }
          />
        </TabPanel>

        <TabPanel value={activeTab} index={3}>
          <NarrativeAnalysis
            data={
              results.type === AnalysisType.Narrative
                ? results
                : { type: AnalysisType.Narrative }
            }
          />
        </TabPanel>
      </Box>
    </Container>
  );
};

export default AnalysisDashboard;
