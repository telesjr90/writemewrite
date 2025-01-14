import React, { useEffect, useState } from 'react';
import { useAnalysis } from '../../contexts/AnalysisContext';
import { usePerformanceMonitor } from '../../hooks/usePerformanceMonitor';
import { CognitiveAnalyzer } from '../../services/CognitiveAnalyzer';
import { CognitiveAnalysis } from '../../types/cognitive';
import { ErrorBoundary } from '../common/ErrorBoundary';
import { Loader } from '../common/Loader';
import { BiasPatternList } from './BiasPatternList';
import styles from './CognitiveAnalysisView.module.scss';
import { CognitiveMetrics } from './CognitiveMetrics';
import { ProcessGraph } from './ProcessGraph';

export const CognitiveAnalysisView: React.FC = () => {
  const { currentSystem } = useAnalysis();
  const [analysis, setAnalysis] = useState<CognitiveAnalysis | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { startMeasurement, endMeasurement } = usePerformanceMonitor();

  const analyzer = new CognitiveAnalyzer();

  useEffect(() => {
    if (currentSystem) {
      analyzeCognitiveSystem();
    }
  }, [currentSystem]);

  const analyzeCognitiveSystem = async () => {
    if (!currentSystem) return;

    try {
      setLoading(true);
      setError(null);

      const measurementId = startMeasurement('cognitive-analysis');
      const result = await analyzer.analyzeCognitiveProcess(
        currentSystem.nodes
      );
      endMeasurement(measurementId);

      setAnalysis(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      console.error('Cognitive analysis error:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <Loader />;
  if (error) return <div className={styles.error}>Error: {error}</div>;
  if (!analysis) return null;

  return (
    <ErrorBoundary>
      <div className={styles.container}>
        <header className={styles.header}>
          <h1 className={styles.title}>Cognitive Analysis Results</h1>
          <p className={styles.timestamp}>
            Analysis completed at{' '}
            {new Date(analysis.timestamp).toLocaleString()}
          </p>
        </header>

        <div className={styles.grid}>
          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>Cognitive Biases</h2>
            <BiasPatternList patterns={analysis.biases} />
          </section>

          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>Cognitive Metrics</h2>
            <CognitiveMetrics metrics={analysis.metrics} />
          </section>
        </div>

        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Thought Process Map</h2>
          <ProcessGraph processes={analysis.thoughtProcesses} />
        </section>
      </div>
    </ErrorBoundary>
  );
};
