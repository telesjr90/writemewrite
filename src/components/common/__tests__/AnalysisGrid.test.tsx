import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { AnalysisGrid } from '../AnalysisGrid';

const mockItems = [
  {
    id: '1',
    title: 'Strong Performance',
    description: 'Application performs well under load',
    type: 'strength' as const,
    category: 'Performance',
    impact: 85,
    priority: 'high' as const,
    metrics: [
      { label: 'Response Time', value: 200, unit: 'ms' },
      { label: 'Throughput', value: 1000, unit: 'req/s' },
    ],
    actions: [
      {
        label: 'View Details',
        onClick: jest.fn(),
        variant: 'primary' as const,
      },
    ],
  },
  {
    id: '2',
    title: 'Security Vulnerability',
    description: 'Potential XSS vulnerability found',
    type: 'weakness' as const,
    category: 'Security',
    impact: 90,
    priority: 'high' as const,
    metrics: [
      { label: 'Risk Score', value: 8.5, unit: '/10' },
      { label: 'Affected Routes', value: 3 },
    ],
    actions: [
      {
        label: 'Fix Now',
        onClick: jest.fn(),
        variant: 'danger' as const,
      },
    ],
  },
  {
    id: '3',
    title: 'Code Coverage',
    description: 'High test coverage across codebase',
    type: 'strength' as const,
    category: 'Testing',
    impact: 75,
    priority: 'medium' as const,
    metrics: [
      { label: 'Coverage', value: 92, unit: '%' },
      { label: 'Tests', value: 1250 },
    ],
  },
];

describe('AnalysisGrid', () => {
  it('renders all items correctly', () => {
    render(<AnalysisGrid items={mockItems} />);

    expect(screen.getByText('Strong Performance')).toBeInTheDocument();
    expect(screen.getByText('Security Vulnerability')).toBeInTheDocument();
    expect(screen.getByText('Code Coverage')).toBeInTheDocument();
  });

  it('filters by type correctly', () => {
    render(<AnalysisGrid items={mockItems} />);

    const typeSelect = screen.getByRole('combobox', { name: /type/i });
    fireEvent.change(typeSelect, { target: { value: 'strength' } });

    expect(screen.getByText('Strong Performance')).toBeInTheDocument();
    expect(screen.getByText('Code Coverage')).toBeInTheDocument();
    expect(screen.queryByText('Security Vulnerability')).not.toBeInTheDocument();
  });

  it('filters by category correctly', () => {
    render(<AnalysisGrid items={mockItems} />);

    const categorySelect = screen.getByRole('combobox', { name: /category/i });
    fireEvent.change(categorySelect, { target: { value: 'Security' } });

    expect(screen.getByText('Security Vulnerability')).toBeInTheDocument();
    expect(screen.queryByText('Strong Performance')).not.toBeInTheDocument();
    expect(screen.queryByText('Code Coverage')).not.toBeInTheDocument();
  });

  it('sorts by priority correctly', () => {
    render(<AnalysisGrid items={mockItems} />);

    const sortSelect = screen.getByRole('combobox', { name: /sort/i });
    fireEvent.change(sortSelect, { target: { value: 'priority' } });

    const items = screen.getAllByRole('article');
    expect(items[0]).toHaveTextContent('high');
    expect(items[1]).toHaveTextContent('high');
    expect(items[2]).toHaveTextContent('medium');
  });

  it('sorts by impact correctly', () => {
    render(<AnalysisGrid items={mockItems} />);

    const sortSelect = screen.getByRole('combobox', { name: /sort/i });
    fireEvent.change(sortSelect, { target: { value: 'impact' } });

    const items = screen.getAllByRole('article');
    expect(items[0]).toHaveTextContent('90%');
    expect(items[1]).toHaveTextContent('85%');
    expect(items[2]).toHaveTextContent('75%');
  });

  it('handles action clicks correctly', () => {
    render(<AnalysisGrid items={mockItems} />);

    const viewDetailsButton = screen.getByText('View Details');
    const fixNowButton = screen.getByText('Fix Now');

    fireEvent.click(viewDetailsButton);
    fireEvent.click(fixNowButton);

    expect(mockItems[0].actions![0].onClick).toHaveBeenCalledTimes(1);
    expect(mockItems[1].actions![0].onClick).toHaveBeenCalledTimes(1);
  });

  it('displays metrics correctly', () => {
    render(<AnalysisGrid items={mockItems} />);

    expect(screen.getByText('200ms')).toBeInTheDocument();
    expect(screen.getByText('1000req/s')).toBeInTheDocument();
    expect(screen.getByText('92%')).toBeInTheDocument();
  });

  it('applies custom className correctly', () => {
    const customClass = 'custom-class';
    render(<AnalysisGrid items={mockItems} className={customClass} />);

    const grid = screen.getByTestId('analysis-grid');
    expect(grid).toHaveClass(customClass);
  });
}); 