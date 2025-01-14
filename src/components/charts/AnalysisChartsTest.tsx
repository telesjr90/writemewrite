import React from 'react';
import { Box, Typography, Paper } from '@mui/material';
import { AnalysisCharts } from './AnalysisCharts';
import { DramaticaAnalysis, DramaticaElement } from '../../types/dramatica';

// Sample analysis data based on prologue.txt
const sampleAnalysis: DramaticaAnalysis = {
  overall: {
    throughline: "A father's storytelling reveals the mythological origins of their world",
    theme: "The power of stories to connect generations and preserve history",
    conflict: "The tension between preserving history and protecting innocence",
    resolution: "Using storytelling as a bridge between past trauma and present hope"
  },
  domains: {
    mind: {
      id: "mind-1",
      name: "Mental Domain",
      description: "Analysis of thought processes and fixed attitudes",
      score: 0.85,
      elements: [
        {
          id: "mind-1-1",
          name: "Memory",
          description: "How characters relate to and preserve their history",
          score: 0.9,
          attributes: {
            impact: "High",
            manifestation: "Storytelling",
            significance: "Cultural preservation"
          }
        },
        {
          id: "mind-1-2",
          name: "Consciousness",
          description: "Awareness and understanding of reality",
          score: 0.8,
          attributes: {
            impact: "Medium",
            manifestation: "Parent-child dialogue",
            significance: "Knowledge transfer"
          }
        },
        {
          id: "mind-1-3",
          name: "Perception",
          description: "How characters view and interpret events",
          score: 0.85,
          attributes: {
            impact: "High",
            manifestation: "Story framing",
            significance: "Perspective shaping"
          }
        }
      ]
    },
    universe: {
      id: "universe-1",
      name: "Universal Domain",
      description: "Analysis of external situations and circumstances",
      score: 0.75,
      elements: [
        {
          id: "universe-1-1",
          name: "Space",
          description: "Physical setting and environment",
          score: 0.8,
          attributes: {
            impact: "High",
            manifestation: "Space station setting",
            significance: "Context establishment"
          }
        },
        {
          id: "universe-1-2",
          name: "Time",
          description: "Temporal aspects and progression",
          score: 0.7,
          attributes: {
            impact: "Medium",
            manifestation: "Day cycle",
            significance: "Routine and structure"
          }
        },
        {
          id: "universe-1-3",
          name: "Context",
          description: "Background and circumstances",
          score: 0.75,
          attributes: {
            impact: "High",
            manifestation: "Family dynamics",
            significance: "Social framework"
          }
        }
      ]
    },
    physics: {
      id: "physics-1",
      name: "Physical Domain",
      description: "Analysis of activities and physical interactions",
      score: 0.8,
      elements: [
        {
          id: "physics-1-1",
          name: "Action",
          description: "Physical activities and movements",
          score: 0.85,
          attributes: {
            impact: "Medium",
            manifestation: "Playful interactions",
            significance: "Bonding"
          }
        },
        {
          id: "physics-1-2",
          name: "Interaction",
          description: "Direct engagement between characters",
          score: 0.8,
          attributes: {
            impact: "High",
            manifestation: "Physical play",
            significance: "Relationship building"
          }
        },
        {
          id: "physics-1-3",
          name: "Response",
          description: "Reactions to physical stimuli",
          score: 0.75,
          attributes: {
            impact: "Medium",
            manifestation: "Emotional responses",
            significance: "Character development"
          }
        }
      ]
    },
    psychology: {
      id: "psychology-1",
      name: "Psychological Domain",
      description: "Analysis of mental processes and manipulation",
      score: 0.9,
      elements: [
        {
          id: "psychology-1-1",
          name: "Emotion",
          description: "Emotional states and responses",
          score: 0.95,
          attributes: {
            impact: "High",
            manifestation: "Parent-child bond",
            significance: "Emotional core"
          }
        },
        {
          id: "psychology-1-2",
          name: "Motivation",
          description: "Character drives and desires",
          score: 0.85,
          attributes: {
            impact: "High",
            manifestation: "Storytelling desire",
            significance: "Plot driver"
          }
        },
        {
          id: "psychology-1-3",
          name: "Growth",
          description: "Character development and change",
          score: 0.9,
          attributes: {
            impact: "High",
            manifestation: "Learning through stories",
            significance: "Character arc"
          }
        }
      ]
    }
  },
  timestamp: new Date().toISOString()
};

export const AnalysisChartsTest: React.FC = () => {
  const handleElementClick = (element: DramaticaElement) => {
    console.log('Selected element:', element);
  };

  return (
    <Box p={3}>
      <Typography variant="h4" gutterBottom>
        Story Analysis Test
      </Typography>
      <Paper elevation={3} sx={{ p: 2, mb: 3 }}>
        <Typography variant="body1">
          This is a test visualization of the Dramatica story analysis for the prologue.txt file.
          Click on any element in the radar charts to see detailed information.
        </Typography>
      </Paper>
      
      <AnalysisCharts
        analysis={sampleAnalysis}
        onElementClick={handleElementClick}
      />
    </Box>
  );
}; 