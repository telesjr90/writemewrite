import React, { useState, useEffect, useCallback } from 'react';
import type { 
  AnalysisResult, 
  CharacterNode, 
  CharacterConnection, 
  PlotPoint, 
  PlotPointConflict,
  ConflictResolutionSuggestion,
  ReadabilityMetrics
} from '../../types/analysis';
import { motion, AnimatePresence } from 'framer-motion';
import { CharacterRelationships } from './CharacterRelationships';
import { RelationshipDetails } from './RelationshipDetails';
import { diffWords } from 'diff';
import { Line as LineChart } from 'react-chartjs-2';
import { ForceGraph2D } from 'react-force-graph';
import { analyzeNarrative } from '../../utils/narrativeAnalysis';
import { ResponsiveLine } from '@nivo/line';
import { ResponsiveHeatMap } from '@nivo/heatmap';
import { ErrorBoundary } from 'react-error-boundary';
import { saveAs } from 'file-saver';
import { Progress } from '../ui/Progress';

interface AnalysisContentProps {
  analysis: AnalysisResult;
  onConfirm?: (confirmed: boolean) => void;
}

interface CollapsibleSectionProps {
  title: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
}

const CollapsibleSection = ({ title, children, defaultOpen = false }: CollapsibleSectionProps) => {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  
  return (
    <div className="mb-3">
      <motion.button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 text-sm font-medium text-gray-700 hover:text-gray-900 w-full"
        whileHover={{ scale: 1.01 }}
        whileTap={{ scale: 0.99 }}
      >
        <motion.div
          initial={false}
          animate={{ rotate: isOpen ? 90 : 0 }}
          transition={{ duration: 0.2 }}
        >
          <Icons.ChevronRight className="h-4 w-4" />
        </motion.div>
        {title}
      </motion.button>
      
      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ 
              height: 'auto', 
              opacity: 1,
              transition: {
                height: {
                  duration: 0.3,
                  ease: 'easeOut'
                },
                opacity: {
                  duration: 0.2,
                  delay: 0.1
                }
              }
            }}
            exit={{ 
              height: 0, 
              opacity: 0,
              transition: {
                height: {
                  duration: 0.3,
                  ease: 'easeIn'
                },
                opacity: {
                  duration: 0.2
                }
              }
            }}
            className="overflow-hidden"
          >
            <div className="mt-2 pl-6">
              {children}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

// Add animations to list items
const ListItem = motion.li;

interface PlotPointVersion {
  timestamp: number;
  description: string;
  importance: number;
  characterConnections: CharacterConnection[];
  conflicts?: PlotPointConflict[];
}

interface PlotPointCommand {
  execute: () => void;
  undo: () => void;
  description: string;
  timestamp: number;
  field?: string;
  oldValue?: any;
  newValue?: any;
}

interface PlotPointDetailProps {
  plotPoint: PlotPoint;
  onClose: () => void;
  onUpdate?: (updatedPoint: PlotPoint) => void;
}

interface TextMetrics {
  complexity: number;
  readability: ReadabilityMetrics;
  sentiment: number;
  uniqueWords: number;
  avgSentenceLength: number;
  sentenceVariety: number;
  vocabularyDiversity: number;
  topicCoherence: number;
}

interface ConflictStats {
  totalConflicts: number;
  resolvedConflicts: number;
  autoResolved: number;
  manuallyResolved: number;
  resolutionTime: number;
}

interface DiffDisplay {
  added: string[];
  removed: string[];
  unchanged: string[];
  moves: Array<{ from: number; to: number; text: string }>;
}

interface ExtendedTextMetrics extends TextMetrics {
  lexicalDensity: number;
  typeTokenRatio: number;
  clauseCount: number;
  subordinationIndex: number;
  readabilityTrends: {
    complexity: number[];
    coherence: number[];
    timestamps: number[];
  };
  stylometricFeatures: {
    averageWordLength: number;
    sentenceLengthVariation: number;
    punctuationDensity: number;
    functionWordRatio: number;
  };
}

interface ConflictResolutionStrategy {
  name: string;
  description: string;
  confidence: number;
  apply: () => void;
}

interface StylometricFeatures {
  averageWordLength: number;
  sentenceLengthVariation: number;
  punctuationDensity: number;
  functionWordRatio: number;
  dramaticaMetrics: {
    throughlineBalance: number;
    characterDynamics: number;
    thematicResonance: number;
    plotProgression: number;
  };
  narrativePatterns: {
    tensionCurve: number[];
    emotionalValence: number[];
    conflictDensity: number[];
    resolutionRate: number;
  };
  structuralAnalysis: {
    actBreakdown: Array<{
      position: number;
      strength: number;
      type: 'setup' | 'confrontation' | 'resolution';
    }>;
    sceneTurnRate: number;
    dramaticaQuadrants: Record<string, number>;
  };
}

interface ExportProgress {
  status: 'idle' | 'processing' | 'success' | 'error';
  progress: number;
  step: string;
  error?: string;
}

interface ExportOptions {
  format: 'json' | 'pdf' | 'md' | 'docx' | 'html' | 'csv';
  includeMetrics: boolean;
  includeSuggestions: boolean;
  includeHistory: boolean;
  customFields?: string[];
}

interface RelationshipFilter {
  type: string[];
  strength: [number, number];
  timeframe: string[];
  conflict: boolean;
}

interface RelationshipSuggestion {
  characters: [string, string];
  confidence: number;
  reason: string;
  potentialType: string;
  conflictPotential: number;
}

interface RelationshipConflict {
  characters: [string, string];
  type: string;
  severity: number;
  description: string;
  resolution?: string;
}

export const AnalysisContent = ({ analysis, onConfirm }: AnalysisContentProps) => {
  const { textAnalysis, narrativeAnalysis, metadata } = analysis;
  const [selectedRelationship, setSelectedRelationship] = useState<{
    source: CharacterNode;
    target: CharacterNode;
  } | null>(null);
  const [selectedPlotPoint, setSelectedPlotPoint] = useState<PlotPoint | null>(null);
  const [exportProgress, setExportProgress] = useState<ExportProgress>({
    status: 'idle',
    progress: 0,
    step: ''
  });
  const [exportOptions, setExportOptions] = useState<ExportOptions>({
    format: 'json',
    includeMetrics: true,
    includeSuggestions: true,
    includeHistory: false,
    customFields: []
  });

  // ... Rest of the component implementation
  return (
    <div>
      {/* Component implementation */}
    </div>
  );
};

export default AnalysisContent; 