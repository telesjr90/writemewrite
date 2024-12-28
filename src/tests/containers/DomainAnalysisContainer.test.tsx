import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { vi } from 'vitest';
import { DomainAnalysisContainer } from '../../containers/DomainAnalysisContainer';
import { analyzeDomainPatterns } from '../../services/domainPatternDetection';

// Mock the service
vi.mock('../../services/domainPatternDetection', () => ({
  analyzeDomainPatterns: vi.fn().mockReturnValue([
    {
      id: 'pattern1',
      name: 'Test Pattern',
      type: 'structural',
      description: 'A test pattern',
      confidence: 0.8,
      affected_domains: ['domain1', 'domain2']
    }
  ])
}));

// Mock D3 for visualization components
vi.mock('d3', () => ({
  select: () => ({
    selectAll: () => ({
      remove: vi.fn(),
      data: () => ({
        join: () => ({
          attr: () => ({
            on: () => ({})
          })
        })
      })
    }),
    append: () => ({
      attr: () => ({})
    })
  }),
  forceSimulation: () => ({
    force: () => ({})
  })
}));

describe('DomainAnalysisContainer', () => {
  const mockInitialData = {
    domains: [
      {
        id: 'domain1',
        name: 'Domain 1',
        type: 'entity',
        attributes: {
          complexity: 0.5,
          stability: 0.8
        },
        relationships: [],
        metrics: {
          stability: 0.8,
          cohesion: 0.7,
          coupling: 0.3,
          complexity: 0.4,
          coverage: 0.9
        }
      },
      {
        id: 'domain2',
        name: 'Domain 2',
        type: 'entity',
        attributes: {
          complexity: 0.3,
          stability: 0.9
        },
        relationships: [],
        metrics: {
          stability: 0.9,
          cohesion: 0.8,
          coupling: 0.2,
          complexity: 0.3,
          coverage: 0.95
        }
      }
    ],
    processes: [
      {
        id: 'process1',
        name: 'Process 1',
        type: 'task',
        parentIds: []
      }
    ],
    processEdges: [
      {
        source: 'process1',
        target: 'process2',
        type: 'flow'
      }
    ],
    beliefs: [
      {
        id: 'belief1',
        name: 'Belief 1',
        type: 'core',
        certainty: 0.8,
        influence: 0.7
      }
    ],
    beliefEdges: [
      {
        source: 'belief1',
        target: 'belief2',
        strength: 0.6
      }
    ]
  };

  it('renders all visualization components', () => {
    render(<DomainAnalysisContainer initialData={mockInitialData} />);
    
    // Check for component titles
    expect(screen.getByText('System Health Overview')).toBeInTheDocument();
    expect(screen.getByText('Cognitive Health Metrics')).toBeInTheDocument();
    expect(screen.getByText('Detected Patterns')).toBeInTheDocument();
    expect(screen.getByText('Cognitive Bias Patterns')).toBeInTheDocument();
    expect(screen.getByText('Process Flow')).toBeInTheDocument();
    expect(screen.getByText('Belief Network')).toBeInTheDocument();
  });

  it('handles domain selection', () => {
    render(<DomainAnalysisContainer initialData={mockInitialData} />);
    
    // Find and click a domain
    const domainElement = screen.getByText('Domain 1');
    fireEvent.click(domainElement);
    
    // Check if metrics are updated
    expect(screen.getByText('80%')).toBeInTheDocument(); // Stability
    expect(screen.getByText('70%')).toBeInTheDocument(); // Cohesion
  });

  it('handles pattern selection', () => {
    render(<DomainAnalysisContainer initialData={mockInitialData} />);
    
    // Find and click a pattern
    const patternElement = screen.getByText('Test Pattern');
    fireEvent.click(patternElement);
    
    // Check if related domain is highlighted
    const selectedDomain = screen.getByText('Domain 1');
    expect(selectedDomain.parentElement).toHaveClass('ring-2');
  });

  it('analyzes patterns on domain changes', () => {
    render(<DomainAnalysisContainer initialData={mockInitialData} />);
    
    expect(analyzeDomainPatterns).toHaveBeenCalledWith(mockInitialData.domains);
  });

  it('applies custom className', () => {
    const { container } = render(
      <DomainAnalysisContainer
        initialData={mockInitialData}
        className="custom-class"
      />
    );
    
    expect(container.firstChild).toHaveClass('custom-class');
  });

  it('handles empty initial data', () => {
    render(<DomainAnalysisContainer />);
    
    // Should render empty states
    expect(screen.getByText('No patterns detected')).toBeInTheDocument();
    expect(screen.getByText('No bias patterns detected')).toBeInTheDocument();
  });
}); 