import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import { BeliefSystemAnalysisView } from '../BeliefSystemAnalysisView';
import { AnalysisProvider } from '../../../contexts/AnalysisContext';
import { mockBeliefSystem } from '../../../mocks/beliefSystem';

jest.mock('../../../utils/beliefSystemAnalyzer');

describe('BeliefSystemAnalysisView', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders loading state initially', () => {
    render(
      <AnalysisProvider>
        <BeliefSystemAnalysisView />
      </AnalysisProvider>
    );
    expect(screen.getByTestId('loading-indicator')).toBeInTheDocument();
  });

  it('displays analysis results when available', async () => {
    render(
      <AnalysisProvider>
        <BeliefSystemAnalysisView />
      </AnalysisProvider>
    );

    await waitFor(() => {
      expect(screen.getByText('Belief System Analysis')).toBeInTheDocument();
      expect(screen.getByText('Detected Patterns')).toBeInTheDocument();
      expect(screen.getByText('System Metrics')).toBeInTheDocument();
    });
  });

  it('handles errors gracefully', async () => {
    jest.spyOn(console, 'error').mockImplementation(() => {});
    
    render(
      <AnalysisProvider>
        <BeliefSystemAnalysisView />
      </AnalysisProvider>
    );

    await waitFor(() => {
      expect(screen.getByText('Error')).toBeInTheDocument();
    });
  });
}); 