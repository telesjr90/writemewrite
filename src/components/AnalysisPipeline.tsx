import React, { useState } from 'react';
import styles from './AnalysisPipeline.module.scss';
import { BeliefAnalysisSystem } from './BeliefAnalysisSystem';

interface AnalysisPipelineProps {
  text: string;
  beliefSystem: BeliefAnalysisSystem;
  onAnalysisComplete: (result: any) => void;
  className?: string;
}

type AnalysisStep =
  | 'idle'
  | 'patterns'
  | 'hierarchy'
  | 'dissonance'
  | 'metrics'
  | 'complete'
  | 'error';

interface StepInfo {
  label: string;
  description: string;
}

const STEP_INFO: Record<AnalysisStep, StepInfo> = {
  idle: {
    label: 'Ready',
    description: 'Click Start to begin analysis'
  },
  patterns: {
    label: 'Pattern Analysis',
    description: 'Identifying belief patterns and relationships'
  },
  hierarchy: {
    label: 'Hierarchy Analysis',
    description: 'Mapping belief hierarchies and dependencies'
  },
  dissonance: {
    label: 'Dissonance Detection',
    description: 'Detecting cognitive dissonance and conflicts'
  },
  metrics: {
    label: 'Metrics Calculation',
    description: 'Computing analysis metrics and scores'
  },
  complete: {
    label: 'Complete',
    description: 'Analysis completed successfully'
  },
  error: {
    label: 'Error',
    description: 'Analysis failed'
  }
};

export const AnalysisPipeline: React.FC<AnalysisPipelineProps> = ({
  text,
  beliefSystem,
  onAnalysisComplete,
  className = ''
}) => {
  const [currentStep, setCurrentStep] = useState<AnalysisStep>('idle');
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState<number>(0);
  const [result, setResult] = useState<any>(null);

  const updateProgress = (step: AnalysisStep) => {
    const stepOrder: AnalysisStep[] = ['patterns', 'hierarchy', 'dissonance', 'metrics'];
    const currentIndex = stepOrder.indexOf(step);
    if (currentIndex !== -1) {
      setProgress((currentIndex + 1) * (100 / stepOrder.length));
    }
  };

  const runAnalysis = async () => {
    setCurrentStep('patterns');
    setError(null);
    setProgress(0);
    setResult(null);

    try {
      // Step 1: Pattern Analysis
      setCurrentStep('patterns');
      updateProgress('patterns');
      const patterns = await beliefSystem.analyzePatterns();

      // Step 2: Hierarchy Analysis
      setCurrentStep('hierarchy');
      updateProgress('hierarchy');
      const hierarchy = await beliefSystem.identifyHierarchy();

      // Step 3: Dissonance Detection
      setCurrentStep('dissonance');
      updateProgress('dissonance');
      const dissonance = await beliefSystem.detectDissonance();

      // Step 4: Get Complete Analysis
      setCurrentStep('metrics');
      updateProgress('metrics');
      const data = await beliefSystem.getBeliefData();

      const finalResult = {
        patterns,
        hierarchy,
        dissonance,
        data
      };

      setResult(finalResult);
      onAnalysisComplete(finalResult);
      setCurrentStep('complete');
      setProgress(100);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Analysis failed');
      setCurrentStep('error');
    }
  };

  const isInProgress = currentStep !== 'idle' && currentStep !== 'complete' && currentStep !== 'error';

  return (
    <div className={`${styles.analysisPipeline} ${className}`}>
      <div className={styles.pipelineHeader}>
        <h2>Belief System Analysis</h2>
        <button
          className={styles.startButton}
          onClick={runAnalysis}
          disabled={isInProgress}
        >
          {isInProgress ? 'Analyzing...' : 'Start Analysis'}
        </button>
      </div>

      <div className={styles.pipelineSteps}>
        {Object.entries(STEP_INFO).map(([step, info]) => {
          if (step === 'idle' || step === 'error') return null;

          const stepKey = step as AnalysisStep;
          const isActive = currentStep === stepKey;
          const isComplete = progress === 100 ||
            (stepKey !== 'complete' &&
             Object.keys(STEP_INFO).indexOf(currentStep) > Object.keys(STEP_INFO).indexOf(step));

          return (
            <div
              key={step}
              className={`${styles.step} ${isActive ? styles.active : ''} ${isComplete ? styles.complete : ''}`}
            >
              <span className={styles.stepLabel}>{info.label}</span>
              <div className={styles.stepIndicator} />
              {isActive && (
                <span className={styles.stepDescription}>{info.description}</span>
              )}
            </div>
          );
        })}
      </div>

      <div className={styles.pipelineStatus}>
        {error ? (
          <div className={styles.error}>
            <span className={styles.errorIcon}>⚠️</span>
            <p className={styles.errorMessage}>{error}</p>
          </div>
        ) : (
          <>
            <p className={styles.statusMessage}>
              {STEP_INFO[currentStep].description}
            </p>
            {isInProgress && (
              <div className={styles.progressBar}>
                <div
                  className={styles.progressFill}
                  style={{ width: `${progress}%` }}
                />
              </div>
            )}
          </>
        )}
      </div>

      {result && currentStep === 'complete' && (
        <div className={styles.summary}>
          <h3>Analysis Summary</h3>
          <div className={styles.summaryStats}>
            <div className={styles.stat}>
              <span className={styles.label}>Patterns Found</span>
              <span className={styles.value}>{result.patterns.length}</span>
            </div>
            <div className={styles.stat}>
              <span className={styles.label}>Hierarchy Depth</span>
              <span className={styles.value}>{result.hierarchy.depth}</span>
            </div>
            <div className={styles.stat}>
              <span className={styles.label}>Dissonance Points</span>
              <span className={styles.value}>{result.dissonance.length}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
