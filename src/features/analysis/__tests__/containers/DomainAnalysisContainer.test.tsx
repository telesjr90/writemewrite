import { DomainAnalysisContainer } from '@/features/analysis/containers/DomainAnalysisContainer';
import { analyzeDomainPatterns } from '@/features/analysis/services/domainPatternDetection';
import { fireEvent, render, screen } from '@testing-library/react';
import { vi } from 'vitest';

// Mock d3 since we don't want to test the actual visualization
vi.mock('d3', () => ({
  select: () => ({
    selectAll: () => ({
      data: () => ({
        join: () => ({
          attr: () => ({
            on: () => ({}),
          }),
        }),
      }),
      append: () => ({
        attr: () => ({}),
      }),
    }),
    forceSimulation: () => ({
      force: () => ({}),
    }),
  }),
}));

// Mock the pattern detection service
vi.mock('@/features/analysis/services/domainPatternDetection', () => ({
  analyzeDomainPatterns: vi.fn().mockReturnValue([
    {
      id: 'pattern1',
      type: 'coupling',
      description: 'A test pattern',
      confidence: 0.8,
      affected_domains: ['domain1', 'domain2'],
    },
  ]),
}));

describe('DomainAnalysisContainer', () => {
  const mockInitialData = {
    domains: [
      {
        id: 'domain1',
        name: 'Domain 1',
        attributes: {
          complexity: 0.5,
          stability: 0.8,
        },
        relationships: [],
        metrics: {
          coupling: 0.3,
          complexity: 0.4,
          coverage: 0.9,
        },
      },
      {
        id: 'domain2',
        name: 'Domain 2',
        attributes: {
          complexity: 0.3,
          stability: 0.9,
        },
        relationships: [],
        metrics: {
          coupling: 0.2,
          complexity: 0.3,
          coverage: 0.95,
        },
      },
    ],
    processes: [
      {
        id: 'process1',
        name: 'Process 1',
        type: 'task',
        parentIds: [],
      },
    ],
    processEdges: [
      {
        source: 'process1',
        target: 'process2',
        type: 'flow',
      },
    ],
    beliefs: [
      {
        id: 'belief1',
        name: 'Belief 1',
        type: 'core',
        certainty: 0.8,
        influence: 0.7,
      },
    ],
    beliefEdges: [
      {
        source: 'belief1',
        target: 'belief2',
        strength: 0.6,
      },
    ],
  };

  it('renders without crashing', () => {
    render(<DomainAnalysisContainer initialData={mockInitialData} />);
    expect(screen.getByText('Domain 1')).toBeInTheDocument();
    expect(screen.getByText('Domain 2')).toBeInTheDocument();
  });

  it('detects patterns when domains are present', () => {
    render(<DomainAnalysisContainer initialData={mockInitialData} />);
    expect(analyzeDomainPatterns).toHaveBeenCalledWith(mockInitialData.domains);
  });

  it('handles domain selection', () => {
    render(<DomainAnalysisContainer initialData={mockInitialData} />);
    const domain1Element = screen.getByText('Domain 1');
    fireEvent.click(domain1Element);
    // Add assertions for selected domain state
  });

  it('handles pattern selection', () => {
    render(<DomainAnalysisContainer initialData={mockInitialData} />);
    const pattern1Element = screen.getByText('A test pattern');
    fireEvent.click(pattern1Element);
    // Add assertions for selected pattern state
  });
});
