import type { Meta, StoryObj } from '@storybook/react';
import { ProgressIndicators } from './ProgressIndicators';
import {
  Activity,
  Users,
  Clock,
  TrendingUp,
  Server,
  AlertTriangle,
  CheckCircle,
  MousePointer,
  BarChart2,
  DollarSign,
} from 'lucide-react';

const meta: Meta<typeof ProgressIndicators> = {
  title: 'Components/ProgressIndicators',
  component: ProgressIndicators,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
  },
};

export default meta;
type Story = StoryObj<typeof ProgressIndicators>;

const mockGroups = [
  {
    title: 'System Performance',
    description: 'Key performance indicators for system health and stability',
    metrics: [
      {
        label: 'Response Time',
        value: 150,
        target: 200,
        unit: 'ms',
        trend: 'down' as const,
        description: 'Average server response time',
        icon: <Server className="w-5 h-5 text-blue-500" />,
        color: 'bg-blue-500',
      },
      {
        label: 'Error Rate',
        value: 0.5,
        target: 1,
        unit: '%',
        trend: 'up' as const,
        description: 'Percentage of failed requests',
        icon: <AlertTriangle className="w-5 h-5 text-red-500" />,
        color: 'bg-red-500',
      },
      {
        label: 'Uptime',
        value: 99.9,
        target: 99.99,
        unit: '%',
        trend: 'neutral' as const,
        description: 'System availability',
        icon: <CheckCircle className="w-5 h-5 text-green-500" />,
        color: 'bg-green-500',
      },
    ],
  },
  {
    title: 'User Engagement',
    description: 'Metrics tracking user activity and interaction',
    metrics: [
      {
        label: 'Active Users',
        value: 15000,
        target: 20000,
        trend: 'up' as const,
        description: 'Currently active users',
        icon: <Users className="w-5 h-5 text-purple-500" />,
        color: 'bg-purple-500',
      },
      {
        label: 'Session Duration',
        value: 5.5,
        unit: 'min',
        trend: 'up' as const,
        description: 'Average time spent per session',
        icon: <Clock className="w-5 h-5 text-indigo-500" />,
        color: 'bg-indigo-500',
      },
      {
        label: 'Conversion Rate',
        value: 3.2,
        target: 5,
        unit: '%',
        trend: 'neutral' as const,
        description: 'User conversion percentage',
        icon: <TrendingUp className="w-5 h-5 text-yellow-500" />,
        color: 'bg-yellow-500',
      },
    ],
  },
  {
    title: 'Business Metrics',
    description: 'Key business performance indicators',
    metrics: [
      {
        label: 'Revenue',
        value: 125000,
        target: 150000,
        unit: '$',
        trend: 'up' as const,
        description: 'Monthly revenue',
        icon: <DollarSign className="w-5 h-5 text-green-500" />,
        color: 'bg-green-500',
      },
      {
        label: 'User Activity',
        value: 85,
        target: 100,
        unit: '%',
        trend: 'up' as const,
        description: 'User engagement score',
        icon: <Activity className="w-5 h-5 text-blue-500" />,
        color: 'bg-blue-500',
      },
      {
        label: 'Click-through Rate',
        value: 2.8,
        target: 3.5,
        unit: '%',
        trend: 'neutral' as const,
        description: 'Advertisement effectiveness',
        icon: <MousePointer className="w-5 h-5 text-purple-500" />,
        color: 'bg-purple-500',
      },
    ],
  },
];

export const Default: Story = {
  args: {
    groups: mockGroups,
  },
};

export const SingleGroup: Story = {
  args: {
    groups: [mockGroups[0]],
  },
};

export const WithoutDescriptions: Story = {
  args: {
    groups: mockGroups.map(group => ({
      ...group,
      description: undefined,
      metrics: group.metrics.map(metric => ({
        ...metric,
        description: undefined,
      })),
    })),
  },
};

export const WithoutTargets: Story = {
  args: {
    groups: mockGroups.map(group => ({
      ...group,
      metrics: group.metrics.map(metric => ({
        ...metric,
        target: undefined,
      })),
    })),
  },
};

export const WithoutTrends: Story = {
  args: {
    groups: mockGroups.map(group => ({
      ...group,
      metrics: group.metrics.map(metric => ({
        ...metric,
        trend: undefined,
      })),
    })),
  },
};

export const WithoutIcons: Story = {
  args: {
    groups: mockGroups.map(group => ({
      ...group,
      metrics: group.metrics.map(metric => ({
        ...metric,
        icon: undefined,
      })),
    })),
  },
};

export const MinimalMetrics: Story = {
  args: {
    groups: [
      {
        title: 'Basic Metrics',
        metrics: [
          {
            label: 'Simple Metric',
            value: 100,
          },
          {
            label: 'Basic Progress',
            value: 75,
            target: 100,
          },
          {
            label: 'With Unit',
            value: 42,
            unit: '%',
          },
        ],
      },
    ],
  },
};

export const CustomStyling: Story = {
  args: {
    groups: mockGroups,
    className: 'max-w-6xl mx-auto bg-gray-50 p-6 rounded-xl shadow-lg',
  },
}; 