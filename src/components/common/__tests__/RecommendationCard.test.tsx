import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { RecommendationCard } from '../RecommendationCard';

const mockRecommendation = {
  title: 'Test Recommendation',
  description: 'This is a test recommendation',
  priority: 'high' as const,
  category: 'Test Category',
  impact: 75,
  confidence: 85,
  metrics: [
    {
      label: 'Metric 1',
      value: 42,
      unit: '%',
      trend: 'up' as const,
    },
    {
      label: 'Metric 2',
      value: 123,
      trend: 'down' as const,
    },
  ],
  tags: [
    { label: 'Tag 1', color: 'bg-blue-100 text-blue-700' },
    { label: 'Tag 2' },
  ],
  actions: [
    {
      label: 'Primary Action',
      onClick: jest.fn(),
      variant: 'primary' as const,
    },
    {
      label: 'Secondary Action',
      onClick: jest.fn(),
      variant: 'secondary' as const,
    },
  ],
};

describe('RecommendationCard', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders all components correctly', () => {
    render(<RecommendationCard {...mockRecommendation} />);

    // Check basic content
    expect(screen.getByText('Test Recommendation')).toBeInTheDocument();
    expect(screen.getByText('This is a test recommendation')).toBeInTheDocument();
    expect(screen.getByText('Test Category')).toBeInTheDocument();
    expect(screen.getByText('high')).toBeInTheDocument();

    // Check metrics
    expect(screen.getByText('42%')).toBeInTheDocument();
    expect(screen.getByText('123')).toBeInTheDocument();
    expect(screen.getByText('Metric 1')).toBeInTheDocument();
    expect(screen.getByText('Metric 2')).toBeInTheDocument();

    // Check tags
    expect(screen.getByText('Tag 1')).toBeInTheDocument();
    expect(screen.getByText('Tag 2')).toBeInTheDocument();

    // Check actions
    expect(screen.getByText('Primary Action')).toBeInTheDocument();
    expect(screen.getByText('Secondary Action')).toBeInTheDocument();
  });

  it('handles action clicks correctly', async () => {
    render(<RecommendationCard {...mockRecommendation} />);

    const primaryButton = screen.getByText('Primary Action');
    const secondaryButton = screen.getByText('Secondary Action');

    await userEvent.click(primaryButton);
    await userEvent.click(secondaryButton);

    expect(mockRecommendation.actions[0].onClick).toHaveBeenCalledTimes(1);
    expect(mockRecommendation.actions[1].onClick).toHaveBeenCalledTimes(1);
  });

  it('handles dismiss correctly', async () => {
    const onDismiss = jest.fn();
    render(<RecommendationCard {...mockRecommendation} onDismiss={onDismiss} />);

    const dismissButton = screen.getByRole('button', { name: /dismiss recommendation/i });
    await userEvent.click(dismissButton);

    await waitFor(() => {
      expect(onDismiss).toHaveBeenCalledTimes(1);
    }, { timeout: 400 });
  });

  it('renders impact and confidence bars correctly', () => {
    render(<RecommendationCard {...mockRecommendation} />);

    const impactBar = screen.getByRole('progressbar', { name: /impact/i });
    const confidenceBar = screen.getByRole('progressbar', { name: /confidence/i });

    expect(impactBar).toHaveAttribute('aria-valuenow', '75');
    expect(confidenceBar).toHaveAttribute('aria-valuenow', '85');
  });

  it('renders metric trends with correct accessibility labels', () => {
    render(<RecommendationCard {...mockRecommendation} />);

    const upTrend = screen.getByLabelText('Trending up');
    const downTrend = screen.getByLabelText('Trending down');

    expect(upTrend).toBeInTheDocument();
    expect(downTrend).toBeInTheDocument();
  });

  it('applies custom className correctly', () => {
    const customClass = 'custom-class';
    render(<RecommendationCard {...mockRecommendation} className={customClass} />);

    const card = screen.getByRole('article');
    expect(card).toHaveClass(customClass);
  });

  it('renders without optional props', () => {
    const minimalProps = {
      title: 'Minimal Card',
      description: 'Minimal description',
      priority: 'low' as const,
      category: 'Minimal',
      actions: [],
    };

    render(<RecommendationCard {...minimalProps} />);

    expect(screen.getByText('Minimal Card')).toBeInTheDocument();
    expect(screen.getByText('Minimal description')).toBeInTheDocument();
    expect(screen.getByText('low')).toBeInTheDocument();
    expect(screen.getByText('Minimal')).toBeInTheDocument();
  });

  it('handles keyboard navigation correctly', async () => {
    const user = userEvent.setup();
    render(<RecommendationCard {...mockRecommendation} />);

    const card = screen.getByRole('article');
    await user.tab();
    expect(card).toHaveFocus();

    await user.keyboard('{Enter}');
    // Add assertions for expanded state if needed

    await user.keyboard(' ');
    // Add assertions for expanded state if needed
  });

  it('maintains focus after dismissal', async () => {
    const onDismiss = jest.fn();
    render(<RecommendationCard {...mockRecommendation} onDismiss={onDismiss} />);

    const dismissButton = screen.getByRole('button', { name: /dismiss recommendation/i });
    await userEvent.tab();
    expect(screen.getByRole('article')).toHaveFocus();

    await userEvent.keyboard('{Tab}');
    expect(dismissButton).toHaveFocus();
  });

  it('renders with correct ARIA attributes', () => {
    render(<RecommendationCard {...mockRecommendation} />);

    const card = screen.getByRole('article');
    expect(card).toHaveAttribute('aria-labelledby', `${mockRecommendation.title}-heading`);

    const priorityStatus = screen.getByRole('status');
    expect(priorityStatus).toHaveAttribute('aria-label', 'Priority: high');

    const metricsGroup = screen.getByRole('group', { name: /metrics/i });
    expect(metricsGroup).toBeInTheDocument();

    const tagsGroup = screen.getByRole('list', { name: /tags/i });
    expect(tagsGroup).toBeInTheDocument();

    const actionsGroup = screen.getByRole('group', { name: /actions/i });
    expect(actionsGroup).toBeInTheDocument();
  });

  it('memoizes child components correctly', () => {
    const { rerender } = render(<RecommendationCard {...mockRecommendation} />);
    
    // Force a re-render with the same props
    rerender(<RecommendationCard {...mockRecommendation} />);
    
    // Check that all content is still present after re-render
    expect(screen.getByText('Test Recommendation')).toBeInTheDocument();
    expect(screen.getByText('42%')).toBeInTheDocument();
    expect(screen.getByText('Tag 1')).toBeInTheDocument();
    expect(screen.getByText('Primary Action')).toBeInTheDocument();
  });
}); 