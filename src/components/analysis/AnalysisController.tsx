import React, { useState } from 'react';
import { useBeliefSystem } from '../../contexts/AnalysisContext';
import { analyzeText } from '../../services/analysisService';
import { LoadingSpinner } from '../common/LoadingSpinner';
import { ErrorDisplay } from '../error/ErrorDisplay';
import { AnalysisErrorBoundary } from '../error/AnalysisErrorBoundary';

const AnalysisForm: React.FC = () => {
  const [text, setText] = useState('');
  const { 
    loading,
    error,
    startAnalysis,
    setBeliefSystem,
    setError
  } = useBeliefSystem();

  const handleAnalysis = async () => {
    if (!text.trim()) return;

    try {
      startAnalysis();
      const result = await analyzeText(text);
      setBeliefSystem(result);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Analysis failed'));
    }
  };

  return (
    <div className="space-y-4">
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        className="w-full min-h-[200px] p-4 border rounded"
        placeholder="Enter text to analyze..."
        disabled={loading}
      />
      
      {error && <ErrorDisplay error={error} />}
      
      <div className="flex justify-end">
        <button
          onClick={handleAnalysis}
          disabled={loading || !text.trim()}
          className="px-4 py-2 bg-blue-500 text-white rounded disabled:bg-gray-300"
        >
          {loading ? (
            <div className="flex items-center space-x-2">
              <LoadingSpinner size="small" />
              <span>Analyzing...</span>
            </div>
          ) : (
            'Analyze'
          )}
        </button>
      </div>
    </div>
  );
};

export const AnalysisController: React.FC = () => {
  const handleError = (error: Error, errorInfo: React.ErrorInfo) => {
    // Log to monitoring service
    console.error('Analysis Component Error:', error, errorInfo);
  };

  return (
    <AnalysisErrorBoundary onError={handleError}>
      <AnalysisForm />
    </AnalysisErrorBoundary>
  );
}; 