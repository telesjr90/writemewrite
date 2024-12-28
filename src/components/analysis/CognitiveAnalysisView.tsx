import React, { useState, useEffect } from 'react';
import { CognitiveAnalyzer } from '../../services/CognitiveAnalyzer';
import { CognitiveAnalysis, ThoughtProcess } from '../../types/cognitive';
import { useAnalysis } from '../../contexts/AnalysisContext';
import { Loader } from '../common/Loader';
import { ErrorBoundary } from '../common/ErrorBoundary';
import { BiasPatternList } from './BiasPatternList';
import { CognitiveMetrics } from './CognitiveMetrics';
import { ProcessGraph } from './ProcessGraph';
import { usePerformanceMonitor } from '../../hooks/usePerformanceMonitor';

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
      const result = await analyzer.analyzeCognitiveProcess(currentSystem.nodes);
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
  if (error) return <div className="text-red-500">Error: {error}</div>;
  if (!analysis) return null;

  return (
    <ErrorBoundary>
      <div className="space-y-6 p-6">
        <header className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900">
            Cognitive Analysis Results
          </h1>
          <p className="mt-2 text-gray-600">
            Analysis completed at {new Date(analysis.timestamp).toLocaleString()}
          </p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <section className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-xl font-semibold mb-4">Cognitive Biases</h2>
            <BiasPatternList patterns={analysis.biases} />
          </section>

          <section className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-xl font-semibold mb-4">Cognitive Metrics</h2>
            <CognitiveMetrics metrics={analysis.metrics} />
          </section>
        </div>

        <section className="bg-white p-6 rounded-lg shadow">
          <h2 className="text-xl font-semibold mb-4">Thought Process Map</h2>
          <ProcessGraph processes={analysis.thoughtProcesses} />
        </section>
      </div>
    </ErrorBoundary>
  );
}; 