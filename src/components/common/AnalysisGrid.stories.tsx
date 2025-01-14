import type { Meta, StoryObj } from '@storybook/react';
import { AnalysisGrid } from './AnalysisGrid';

const meta: Meta<typeof AnalysisGrid> = {
  title: 'Components/AnalysisGrid',
  component: AnalysisGrid,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
  },
};

export default meta;
type Story = StoryObj<typeof AnalysisGrid>;

const mockItems = [
  {
    id: '1',
    title: 'Strong Performance',
    description: 'Application performs well under load with minimal latency. Response times are consistently below target thresholds.',
    type: 'strength',
    category: 'Performance',
    impact: 85,
    priority: 'high',
    metrics: [
      { label: 'Response Time', value: 200, unit: 'ms' },
      { label: 'Throughput', value: 1000, unit: 'req/s' },
      { label: 'Error Rate', value: 0.1, unit: '%' },
    ],
    actions: [
      {
        label: 'View Details',
        onClick: () => console.log('Viewing performance details...'),
        variant: 'primary',
      },
      {
        label: 'Monitor',
        onClick: () => console.log('Opening monitoring dashboard...'),
        variant: 'secondary',
      },
    ],
  },
  {
    id: '2',
    title: 'Security Vulnerability',
    description: 'Potential XSS vulnerability found in user input handling. Immediate attention required to prevent potential exploits.',
    type: 'weakness',
    category: 'Security',
    impact: 90,
    priority: 'high',
    metrics: [
      { label: 'Risk Score', value: 8.5, unit: '/10' },
      { label: 'Affected Routes', value: 3 },
      { label: 'Time Critical', value: 24, unit: 'hrs' },
    ],
    actions: [
      {
        label: 'Fix Now',
        onClick: () => console.log('Initiating fix...'),
        variant: 'danger',
      },
      {
        label: 'View Report',
        onClick: () => console.log('Opening security report...'),
        variant: 'secondary',
      },
    ],
  },
  {
    id: '3',
    title: 'Code Coverage',
    description: 'High test coverage across codebase with comprehensive unit and integration tests.',
    type: 'strength',
    category: 'Testing',
    impact: 75,
    priority: 'medium',
    metrics: [
      { label: 'Coverage', value: 92, unit: '%' },
      { label: 'Tests', value: 1250 },
      { label: 'Pass Rate', value: 99.8, unit: '%' },
    ],
    actions: [
      {
        label: 'View Tests',
        onClick: () => console.log('Opening test dashboard...'),
        variant: 'primary',
      },
    ],
  },
  {
    id: '4',
    title: 'Documentation Gaps',
    description: 'Several API endpoints lack proper documentation, making integration difficult for new developers.',
    type: 'weakness',
    category: 'Documentation',
    impact: 60,
    priority: 'medium',
    metrics: [
      { label: 'Coverage', value: 65, unit: '%' },
      { label: 'Missing Docs', value: 12 },
    ],
    actions: [
      {
        label: 'Add Docs',
        onClick: () => console.log('Opening documentation editor...'),
        variant: 'primary',
      },
    ],
  },
  {
    id: '5',
    title: 'CI/CD Pipeline',
    description: 'Robust automated deployment pipeline with comprehensive checks and balances.',
    type: 'strength',
    category: 'DevOps',
    impact: 80,
    priority: 'high',
    metrics: [
      { label: 'Success Rate', value: 98.5, unit: '%' },
      { label: 'Avg Deploy', value: 15, unit: 'min' },
    ],
    actions: [
      {
        label: 'View Pipeline',
        onClick: () => console.log('Opening pipeline dashboard...'),
        variant: 'secondary',
      },
    ],
  },
];

export const Default: Story = {
  args: {
    items: mockItems,
  },
};

export const StrengthsOnly: Story = {
  args: {
    items: mockItems.filter(item => item.type === 'strength'),
  },
};

export const WeaknessesOnly: Story = {
  args: {
    items: mockItems.filter(item => item.type === 'weakness'),
  },
};

export const HighPriorityOnly: Story = {
  args: {
    items: mockItems.filter(item => item.priority === 'high'),
  },
};

export const NoMetrics: Story = {
  args: {
    items: mockItems.map(item => ({ ...item, metrics: undefined })),
  },
};

export const NoActions: Story = {
  args: {
    items: mockItems.map(item => ({ ...item, actions: undefined })),
  },
};

export const CustomStyling: Story = {
  args: {
    items: mockItems,
    className: 'max-w-4xl mx-auto bg-gray-50 p-6 rounded-xl',
  },
}; 