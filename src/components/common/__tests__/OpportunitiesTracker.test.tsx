import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { OpportunitiesTracker } from '../OpportunitiesTracker';

const mockOpportunities = [
  {
    id: '1',
    title: 'Market Expansion',
    description: 'Expand into new market segments',
    status: 'new' as const,
    category: 'Growth',
    priority: 'high' as const,
    effort: 'significant' as const,
    roi: 85,
    deadline: '2024-06-30',
    assignee: 'John Doe',
    tags: ['strategic', 'revenue'],
    metrics: [
      { label: 'Market Size', value: 5, unit: 'M' },
      { label: 'Potential Revenue', value: 2.5, unit: 'M' },
    ],
    dependencies: ['Market Research', 'Budget Approval'],
    actions: [
      {
        label: 'Start Project',
        onClick: jest.fn(),
        variant: 'primary',
      },
    ],
  },
  {
    id: '2',
    title: 'Process Automation',
    description: 'Automate manual workflows',
    status: 'in_progress' as const,
    category: 'Operations',
    priority: 'medium' as const,
    effort: 'moderate' as const,
    roi: 60,
    deadline: '2024-04-15',
    assignee: 'Jane Smith',
    tags: ['automation', 'efficiency'],
    metrics: [
      { label: 'Time Saved', value: 20, unit: 'hrs/week' },
      { label: 'Cost Reduction', value: 15, unit: '%' },
    ],
    actions: [
      {
        label: 'View Progress',
        onClick: jest.fn(),
        variant: 'secondary',
      },
    ],
  },
  {
    id: '3',
    title: 'Training Program',
    description: 'Implement new training program',
    status: 'completed' as const,
    category: 'HR',
    priority: 'low' as const,
    effort: 'minimal' as const,
    roi: 40,
    metrics: [
      { label: 'Employees Trained', value: 50 },
      { label: 'Satisfaction', value: 4.5, unit: '/5' },
    ],
    actions: [
      {
        label: 'View Report',
        onClick: jest.fn(),
        variant: 'secondary',
      },
    ],
  },
];

describe('OpportunitiesTracker', () => {
  it('renders all opportunities correctly', () => {
    render(<OpportunitiesTracker opportunities={mockOpportunities} />);

    expect(screen.getByText('Market Expansion')).toBeInTheDocument();
    expect(screen.getByText('Process Automation')).toBeInTheDocument();
    expect(screen.getByText('Training Program')).toBeInTheDocument();
  });

  it('filters by status correctly', () => {
    render(<OpportunitiesTracker opportunities={mockOpportunities} />);

    const statusSelect = screen.getByRole('combobox', { name: /status/i });
    fireEvent.change(statusSelect, { target: { value: 'in_progress' } });

    expect(screen.getByText('Process Automation')).toBeInTheDocument();
    expect(screen.queryByText('Market Expansion')).not.toBeInTheDocument();
    expect(screen.queryByText('Training Program')).not.toBeInTheDocument();
  });

  it('filters by category correctly', () => {
    render(<OpportunitiesTracker opportunities={mockOpportunities} />);

    const categorySelect = screen.getByRole('combobox', { name: /category/i });
    fireEvent.change(categorySelect, { target: { value: 'Growth' } });

    expect(screen.getByText('Market Expansion')).toBeInTheDocument();
    expect(screen.queryByText('Process Automation')).not.toBeInTheDocument();
    expect(screen.queryByText('Training Program')).not.toBeInTheDocument();
  });

  it('sorts by priority correctly', () => {
    render(<OpportunitiesTracker opportunities={mockOpportunities} />);

    const sortSelect = screen.getByRole('combobox', { name: /sort/i });
    fireEvent.change(sortSelect, { target: { value: 'priority' } });

    const items = screen.getAllByRole('article');
    expect(items[0]).toHaveTextContent('high');
    expect(items[1]).toHaveTextContent('medium');
    expect(items[2]).toHaveTextContent('low');
  });

  it('sorts by ROI correctly', () => {
    render(<OpportunitiesTracker opportunities={mockOpportunities} />);

    const sortSelect = screen.getByRole('combobox', { name: /sort/i });
    fireEvent.change(sortSelect, { target: { value: 'roi' } });

    const items = screen.getAllByRole('article');
    expect(items[0]).toHaveTextContent('85%');
    expect(items[1]).toHaveTextContent('60%');
    expect(items[2]).toHaveTextContent('40%');
  });

  it('sorts by effort correctly', () => {
    render(<OpportunitiesTracker opportunities={mockOpportunities} />);

    const sortSelect = screen.getByRole('combobox', { name: /sort/i });
    fireEvent.change(sortSelect, { target: { value: 'effort' } });

    const items = screen.getAllByRole('article');
    expect(items[0]).toHaveTextContent('significant');
    expect(items[1]).toHaveTextContent('moderate');
    expect(items[2]).toHaveTextContent('minimal');
  });

  it('sorts by deadline correctly', () => {
    render(<OpportunitiesTracker opportunities={mockOpportunities} />);

    const sortSelect = screen.getByRole('combobox', { name: /sort/i });
    fireEvent.change(sortSelect, { target: { value: 'deadline' } });

    const items = screen.getAllByRole('article');
    expect(items[0]).toHaveTextContent('2024-06-30');
    expect(items[1]).toHaveTextContent('2024-04-15');
  });

  it('toggles sort order correctly', () => {
    render(<OpportunitiesTracker opportunities={mockOpportunities} />);

    const sortOrderButton = screen.getByText('↓');
    fireEvent.click(sortOrderButton);

    const items = screen.getAllByRole('article');
    expect(items[0]).toHaveTextContent('low');
    expect(items[1]).toHaveTextContent('medium');
    expect(items[2]).toHaveTextContent('high');
  });

  it('handles action clicks correctly', () => {
    render(<OpportunitiesTracker opportunities={mockOpportunities} />);

    const startProjectButton = screen.getByText('Start Project');
    const viewProgressButton = screen.getByText('View Progress');
    const viewReportButton = screen.getByText('View Report');

    fireEvent.click(startProjectButton);
    fireEvent.click(viewProgressButton);
    fireEvent.click(viewReportButton);

    expect(mockOpportunities[0].actions[0].onClick).toHaveBeenCalledTimes(1);
    expect(mockOpportunities[1].actions[0].onClick).toHaveBeenCalledTimes(1);
    expect(mockOpportunities[2].actions[0].onClick).toHaveBeenCalledTimes(1);
  });

  it('displays metrics correctly', () => {
    render(<OpportunitiesTracker opportunities={mockOpportunities} />);

    expect(screen.getByText('5M')).toBeInTheDocument();
    expect(screen.getByText('20hrs/week')).toBeInTheDocument();
    expect(screen.getByText('4.5/5')).toBeInTheDocument();
  });

  it('displays dependencies correctly', () => {
    render(<OpportunitiesTracker opportunities={mockOpportunities} />);

    expect(screen.getByText('Market Research')).toBeInTheDocument();
    expect(screen.getByText('Budget Approval')).toBeInTheDocument();
  });

  it('applies custom className correctly', () => {
    const customClass = 'custom-class';
    render(<OpportunitiesTracker opportunities={mockOpportunities} className={customClass} />);

    const tracker = screen.getByTestId('opportunities-tracker');
    expect(tracker).toHaveClass(customClass);
  });
}); 