import React, { useEffect, useState } from 'react';
import { useAnalysis } from '../../contexts/AnalysisContext';
import { BeliefAnalysisResult, BeliefSystem } from '../../types/belief';
import { BeliefSystemAnalyzer } from '../../utils/beliefSystemAnalyzer';
import { ErrorBoundary } from '../common/ErrorBoundary';
import { Loader } from '../common/Loader';
import { BeliefGraph } from './BeliefGraph';
import styles from './BeliefSystemAnalysisView.module.scss';
import { MetricsDisplay } from './MetricsDisplay';
import { PatternList } from './PatternList';

export const BeliefSystemAnalysisView: React.FC = () => {
  const { currentSystem, updateAnalysis } = useAnalysis();
  const [result, setResult] = useState<BeliefAnalysisResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const analyzer = new BeliefSystemAnalyzer();

  useEffect(() => {
    if (currentSystem) {
      analyzeSystem(currentSystem);
    }
  }, [currentSystem]);

  const analyzeSystem = async (system: BeliefSystem) => {
    setLoading(true);
    setError(null);

    try {
      const analysisResult = await analyzer.analyzeBeliefSystem(system);
      setResult(analysisResult);
      updateAnalysis(analysisResult);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Analysis failed');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <Loader message="Analyzing belief system..." />;
  }

  if (error) {
    return (
      <div className={styles.error}>
        <h3>Analysis Error</h3>
        <p>{error}</p>
      </div>
    );
  }

  if (!result) {
    return (
      <div className={styles.empty}>
        <p>No belief system to analyze. Please select or upload a system.</p>
      </div>
    );
  }

  return (
    <ErrorBoundary>
      <div className={styles.container}>
        <header className={styles.header}>
          <h1 className={styles.title}>Belief System Analysis</h1>
          <p className={styles.timestamp}>
            Analysis completed at {result.timestamp.toLocaleString()}
          </p>
        </header>

        <div className={styles.grid}>
          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>Detected Patterns</h2>
            <PatternList patterns={result.patterns} />
          </section>

          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>System Metrics</h2>
            <MetricsDisplay metrics={result.metrics} />
          </section>
        </div>

        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Belief Network Visualization</h2>
          <BeliefGraph nodes={result.graph} />
        </section>
      </div>
    </ErrorBoundary>
  );
};
