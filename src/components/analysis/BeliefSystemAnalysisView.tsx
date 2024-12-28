import React, { useState, useEffect } from 'react';
import { useAnalysis } from '../../contexts/AnalysisContext';
import { BeliefSystemAnalyzer } from '../../utils/beliefSystemAnalyzer';
import { BeliefSystem, BeliefAnalysisResult } from '../../types/belief';
import { Loader } from '../common/Loader';
import { ErrorBoundary } from '../common/ErrorBoundary';
import { PatternList } from './PatternList';
import { MetricsDisplay } from './MetricsDisplay';
import { BeliefGraph } from './BeliefGraph';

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
      <div className="p-4 bg-red-50 text-red-700 rounded-md">
        <h3 className="font-semibold">Analysis Error</h3>
        <p>{error}</p>
      </div>
    );
  }

  if (!result) {
    return (
      <div className="p-4">
        <p>No belief system to analyze. Please select or upload a system.</p>
      </div>
    );
  }

  return (
    <ErrorBoundary>
      <div className="p-6 space-y-6">
        <header className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Belief System Analysis</h1>
          <p className="text-gray-600">
            Analysis completed at {result.timestamp.toLocaleString()}
          </p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <section className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-xl font-semibold mb-4">Detected Patterns</h2>
            <PatternList patterns={result.patterns} />
          </section>

          <section className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-xl font-semibold mb-4">System Metrics</h2>
            <MetricsDisplay metrics={result.metrics} />
          </section>
        </div>

        <section className="bg-white p-6 rounded-lg shadow">
          <h2 className="text-xl font-semibold mb-4">Belief Network Visualization</h2>
          <BeliefGraph nodes={result.graph} />
        </section>
      </div>
    </ErrorBoundary>
  );
}; 