import type { Meta, StoryObj } from '@storybook/react';
import { RecommendationCard } from './RecommendationCard';

const meta: Meta<typeof RecommendationCard> = {
  title: 'Components/RecommendationCard',
  component: RecommendationCard,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
  },
};

export default meta;
type Story = StoryObj<typeof RecommendationCard>;

const mockMetrics = [
  {
    label: 'Engagement',
    value: 42,
    unit: '%',
    trend: 'up' as const,
  },
  {
    label: 'Responses',
    value: 123,
    trend: 'down' as const,
  },
  {
    label: 'Accuracy',
    value: 95,
    unit: '%',
    trend: 'neutral' as const,
  },
];

const mockTags = [
  { label: 'Performance', color: 'bg-purple-100 text-purple-700' },
  { label: 'Security', color: 'bg-red-100 text-red-700' },
  { label: 'UX', color: 'bg-blue-100 text-blue-700' },
];

const mockActions = [
  {
    label: 'Apply Fix',
    onClick: () => console.log('Applying fix...'),
    variant: 'primary' as const,
    icon: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
      </svg>
    ),
  },
  {
    label: 'Learn More',
    onClick: () => console.log('Opening documentation...'),
    variant: 'secondary' as const,
    icon: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
  },
  {
    label: 'Dismiss',
    onClick: () => console.log('Dismissing...'),
    variant: 'danger' as const,
    icon: (
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
      </svg>
    ),
  },
];

export const Default: Story = {
  args: {
    title: 'Optimize Database Queries',
    description: 'Current database queries are not optimized for performance. Implementing indexes and query caching could improve response times by up to 75%.',
    priority: 'high',
    category: 'Performance',
    impact: 75,
    confidence: 85,
    metrics: mockMetrics,
    tags: mockTags,
    actions: mockActions,
  },
};

export const WithoutMetrics: Story = {
  args: {
    ...Default.args,
    metrics: undefined,
  },
};

export const WithoutTags: Story = {
  args: {
    ...Default.args,
    tags: undefined,
  },
};

export const MediumPriority: Story = {
  args: {
    ...Default.args,
    priority: 'medium',
    title: 'Update Dependencies',
    description: 'Several dependencies are outdated. Updating them will improve security and add new features.',
  },
};

export const LowPriority: Story = {
  args: {
    ...Default.args,
    priority: 'low',
    title: 'Add Documentation',
    description: 'Adding more detailed documentation would improve developer experience.',
  },
};

export const Minimal: Story = {
  args: {
    title: 'Simple Recommendation',
    description: 'A simple recommendation with minimal props.',
    priority: 'low',
    category: 'General',
    actions: [mockActions[1]],
  },
};

export const WithDismiss: Story = {
  args: {
    ...Default.args,
    onDismiss: () => console.log('Dismissing card...'),
  },
};

export const CustomStyling: Story = {
  args: {
    ...Default.args,
    className: 'max-w-xl mx-auto shadow-lg',
  },
}; 