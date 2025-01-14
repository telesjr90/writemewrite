import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { CognitiveAnalysisView } from '../CognitiveAnalysisView';
import { CognitiveAnalyzer } from '../../../services/CognitiveAnalyzer';
import { AnalysisProvider } from '../../../contexts/AnalysisContext';
import { mockBeliefSystem } from '../../../mocks/beliefSystem';
import { usePerformanceMonitor } from '../../../hooks/usePerformanceMonitor';

jest.mock('../../../services/CognitiveAnalyzer');
jest.mock('../../../hooks/usePerformanceMonitor');

describe('Cognitive Analysis Integration', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should perform full cognitive analysis workflow', async () => {
    const mockAnalyzer = new CognitiveAnalyzer();
    const mockAnalysis = {
      thoughtProcesses: [
        {
          id: 'process1',
          sourceBeliefId: 'belief1',
          type: 'deductive',
          strength: 0.8,
          connections: [],
          reasoning: {
            type: 'deductive',
            confidence: 0.8,
            evidence: [],
            assumptions: []
          }
        }
      ],
      biases: [
        {
          id: 'bias1',
          name: 'Confirmation Bias',
          description: 'Test bias',
          confidence: 0.9
        }
      ],
      metrics: {
        flexibility: 0.7,
        consistency: 0.8,
        complexity: 0.6,
        resilience: 0.75
      },
      timestamp: new Date().toISOString()
    };

    (mockAnalyzer.analyzeCognitiveProcess as jest.Mock).mockResolvedValue(mockAnalysis);

    render(
      <AnalysisProvider>
        <CognitiveAnalysisView />
      </AnalysisProvider>
    );

    // Verify loading state
    expect(screen.getByTestId('loading-indicator')).toBeInTheDocument();

    // Wait for analysis to complete
    await waitFor(() => {
      expect(screen.queryByTestId('loading-indicator')).not.toBeInTheDocument();
    });

    // Verify components are rendered with correct data
    expect(screen.getByText('Cognitive Analysis Results')).toBeInTheDocument();
    expect(screen.getByText('Confirmation Bias')).toBeInTheDocument();
    expect(screen.getByText('80%')).toBeInTheDocument(); // Consistency metric
  });

  it('should handle performance monitoring', async () => {
    const mockStartMeasurement = jest.fn().mockReturnValue('test-id');
    const mockEndMeasurement = jest.fn();

    (usePerformanceMonitor as jest.Mock).mockReturnValue({
      startMeasurement: mockStartMeasurement,
      endMeasurement: mockEndMeasurement
    });

    render(
      <AnalysisProvider>
        <CognitiveAnalysisView />
      </AnalysisProvider>
    );

    await waitFor(() => {
      expect(mockStartMeasurement).toHaveBeenCalledWith('cognitive-analysis');
      expect(mockEndMeasurement).toHaveBeenCalledWith('test-id');
    });
  });

  it('should handle errors gracefully', async () => {
    const mockAnalyzer = new CognitiveAnalyzer();
    (mockAnalyzer.analyzeCognitiveProcess as jest.Mock).mockRejectedValue(
      new Error('Analysis failed')
    );

    render(
      <AnalysisProvider>
        <CognitiveAnalysisView />
      </AnalysisProvider>
    );

    await waitFor(() => {
      expect(screen.getByText('Error: Analysis failed')).toBeInTheDocument();
    });
  });
}); 