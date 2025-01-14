import clsx from 'clsx';
import React, { useCallback, useEffect, useState } from 'react';
import {
    AnalysisFeature,
    AnalysisPriority,
    AnalysisProgress,
    AnalysisStage,
    AnalysisStatus,
    BasicAnalysis,
    CompleteAnalysis,
    DetailedAnalysis,
    StageTimeouts
} from '../../../types';
import { BeliefAnalysisSystem } from '../systems/BeliefAnalysisSystem';
import styles from './AnalysisPipeline.module.scss';

interface AnalysisPipelineProps {
  text: string;
  onAnalysisComplete?: (results: CompleteAnalysis) => void;
  onAnalysisProgress?: (progress: AnalysisProgress) => void;
  onAnalysisError?: (error: Error) => void;
  features?: AnalysisFeature[];
  timeouts?: Partial<StageTimeouts>;
  priorities?: AnalysisPriority[];
}

const defaultTimeouts: StageTimeouts = {
  initial: 100,
  standard: 500,
  deep: 2000
};

const defaultFeatures: AnalysisFeature[] = [
  {
    id: 'basic-metrics',
    name: 'Basic Text Metrics',
    stage: 'initial',
    priority: 'high',
    timeout: 100
  },
  {
    id: 'character-beliefs',
    name: 'Character Belief Analysis',
    stage: 'deep',
    priority: 'medium',
    timeout: 2000,
    dependencies: ['basic-metrics']
  }
];

export const AnalysisPipeline: React.FC<AnalysisPipelineProps> = ({
  text,
  onAnalysisComplete,
  onAnalysisProgress,
  onAnalysisError,
  features = defaultFeatures,
  timeouts = defaultTimeouts,
  priorities = ['high', 'medium', 'low']
}) => {
  const [currentStage, setCurrentStage] = useState<AnalysisStage>('initial');
  const [progress, setProgress] = useState<AnalysisProgress>({
    status: AnalysisStatus.IDLE,
    progress: 0
  });
  const [results, setResults] = useState<Partial<CompleteAnalysis>>({});
  const [error, setError] = useState<Error | null>(null);

  const beliefSystem = new BeliefAnalysisSystem();

  const updateProgress = useCallback((stage: AnalysisStage, percent: number, message?: string) => {
    const newProgress: AnalysisProgress = {
      status: AnalysisStatus.ANALYZING,
      progress: percent,
      message,
      startTime: progress.startTime || Date.now()
    };
    setProgress(newProgress);
    onAnalysisProgress?.(newProgress);
  }, [progress.startTime, onAnalysisProgress]);

  const performBasicAnalysis = useCallback(async (): Promise<BasicAnalysis> => {
    updateProgress('initial', 10, 'Performing basic text analysis');

    // Basic text analysis logic here
    const basicAnalysis: BasicAnalysis = {
      wordCount: text.split(/\s+/).length,
      readingTime: Math.ceil(text.split(/\s+/).length / 200), // Avg reading speed
      complexity: {
        sentences: text.split(/[.!?]+/).length,
        avgWordLength: text.length / text.split(/\s+/).length,
        readabilityScore: 0 // Implement readability scoring
      },
      timestamp: Date.now()
    };

    updateProgress('initial', 30, 'Basic analysis complete');
    return basicAnalysis;
  }, [text, updateProgress]);

  const performDetailedAnalysis = useCallback(async (
    basicResults: BasicAnalysis
  ): Promise<DetailedAnalysis> => {
    updateProgress('standard', 40, 'Performing detailed analysis');

    // Detailed analysis including character beliefs
    const detailedAnalysis: DetailedAnalysis = {
      ...basicResults,
      characters: [],
      themes: [],
      sentiment: {
        overall: 0,
        progression: []
      },
      timestamp: Date.now()
    };

    updateProgress('standard', 60, 'Detailed analysis complete');
    return detailedAnalysis;
  }, [updateProgress]);

  const performDeepAnalysis = useCallback(async (
    detailedResults: DetailedAnalysis
  ): Promise<CompleteAnalysis> => {
    updateProgress('deep', 70, 'Performing deep analysis');

    // Analyze character beliefs
    const characterIds = detailedResults.characters.map(c => c.name);
    const beliefResults = await beliefSystem.batchAnalyzeBeliefs(text, characterIds);

    const completeAnalysis: CompleteAnalysis = {
      ...detailedResults,
      plotStructure: {
        scenes: [],
        throughlines: [],
        tension: {
          points: [],
          peaks: [],
          valleys: [],
          average: 0
        },
        pacing: {
          overall: 0,
          variations: []
        }
      },
      styleMetrics: {
        frequency: 0,
        markers: {},
        examples: []
      },
      relationships: [],
      timestamp: Date.now()
    };

    updateProgress('deep', 100, 'Analysis complete');
    return completeAnalysis;
  }, [text, beliefSystem, updateProgress]);

  const runAnalysis = useCallback(async () => {
    try {
      setProgress({
        status: AnalysisStatus.ANALYZING,
        progress: 0,
        startTime: Date.now()
      });

      // Run analysis pipeline stages
      const basicResults = await performBasicAnalysis();
      setResults(basicResults);
      setCurrentStage('standard');

      const detailedResults = await performDetailedAnalysis(basicResults);
      setResults(detailedResults);
      setCurrentStage('deep');

      const completeResults = await performDeepAnalysis(detailedResults);
      setResults(completeResults);

      setProgress({
        status: AnalysisStatus.COMPLETE,
        progress: 100,
        startTime: progress.startTime,
        endTime: Date.now()
      });

      onAnalysisComplete?.(completeResults);
    } catch (err) {
      const error = err instanceof Error ? err : new Error(String(err));
      setError(error);
      setProgress({
        status: AnalysisStatus.ERROR,
        progress: progress.progress,
        error: error.message,
        startTime: progress.startTime,
        endTime: Date.now()
      });
      onAnalysisError?.(error);
    }
  }, [
    performBasicAnalysis,
    performDetailedAnalysis,
    performDeepAnalysis,
    progress.startTime,
    onAnalysisComplete,
    onAnalysisError
  ]);

  useEffect(() => {
    if (text && progress.status === AnalysisStatus.IDLE) {
      runAnalysis();
    }
  }, [text, progress.status, runAnalysis]);

  return (
    <div className={styles['analysis-pipeline']}>
      <div className={styles['analysis-progress']}>
        <div
          className={styles['progress-bar']}
          style={{ width: `${progress.progress}%` }}
        />
        <div className={clsx(styles.status, {
          [styles.analyzing]: progress.status === AnalysisStatus.ANALYZING
        })}>
          {progress.status === AnalysisStatus.ANALYZING && (
            <>
              Analyzing... {Math.round(progress.progress)}%
              {progress.message && <p>{progress.message}</p>}
            </>
          )}
          {progress.status === AnalysisStatus.COMPLETE && (
            <p>Analysis complete</p>
          )}
          {progress.status === AnalysisStatus.ERROR && (
            <p className={styles.error}>Error: {error?.message}</p>
          )}
        </div>
      </div>
    </div>
  );
};
