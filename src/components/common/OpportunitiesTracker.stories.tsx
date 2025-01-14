import type { Meta, StoryObj } from '@storybook/react';
import { OpportunitiesTracker } from './OpportunitiesTracker';

const meta: Meta<typeof OpportunitiesTracker> = {
  title: 'Components/OpportunitiesTracker',
  component: OpportunitiesTracker,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
  },
};

export default meta;
type Story = StoryObj<typeof OpportunitiesTracker>;

const mockOpportunities = [
  {
    id: '1',
    title: 'Market Expansion',
    description: 'Expand into new market segments with focus on emerging technologies and digital transformation solutions.',
    status: 'new',
    category: 'Growth',
    priority: 'high',
    effort: 'significant',
    roi: 85,
    deadline: '2024-06-30',
    assignee: 'John Doe',
    tags: ['strategic', 'revenue', 'expansion'],
    metrics: [
      { label: 'Market Size', value: 5, unit: 'M' },
      { label: 'Potential Revenue', value: 2.5, unit: 'M' },
      { label: 'Growth Rate', value: 25, unit: '%' },
    ],
    dependencies: ['Market Research', 'Budget Approval', 'Team Formation'],
    actions: [
      {
        label: 'Start Project',
        onClick: () => console.log('Starting project...'),
        variant: 'primary',
      },
      {
        label: 'View Details',
        onClick: () => console.log('Viewing details...'),
        variant: 'secondary',
      },
    ],
  },
  {
    id: '2',
    title: 'Process Automation',
    description: 'Implement automated workflows to streamline operations and reduce manual intervention in key business processes.',
    status: 'in_progress',
    category: 'Operations',
    priority: 'medium',
    effort: 'moderate',
    roi: 60,
    deadline: '2024-04-15',
    assignee: 'Jane Smith',
    tags: ['automation', 'efficiency', 'digital'],
    metrics: [
      { label: 'Time Saved', value: 20, unit: 'hrs/week' },
      { label: 'Cost Reduction', value: 15, unit: '%' },
      { label: 'Error Rate', value: -40, unit: '%' },
    ],
    dependencies: ['System Analysis', 'Tool Selection'],
    actions: [
      {
        label: 'View Progress',
        onClick: () => console.log('Viewing progress...'),
        variant: 'primary',
      },
      {
        label: 'Add Update',
        onClick: () => console.log('Adding update...'),
        variant: 'secondary',
      },
    ],
  },
  {
    id: '3',
    title: 'Training Program',
    description: 'Develop and implement comprehensive training program for new technology stack and development practices.',
    status: 'completed',
    category: 'HR',
    priority: 'low',
    effort: 'minimal',
    roi: 40,
    assignee: 'Mike Johnson',
    tags: ['training', 'development', 'skills'],
    metrics: [
      { label: 'Employees Trained', value: 50 },
      { label: 'Satisfaction', value: 4.5, unit: '/5' },
      { label: 'Completion Rate', value: 95, unit: '%' },
    ],
    actions: [
      {
        label: 'View Report',
        onClick: () => console.log('Viewing report...'),
        variant: 'secondary',
      },
    ],
  },
  {
    id: '4',
    title: 'Security Enhancement',
    description: 'Implement advanced security measures and protocols to protect against emerging cyber threats.',
    status: 'blocked',
    category: 'Security',
    priority: 'high',
    effort: 'significant',
    roi: 75,
    deadline: '2024-03-01',
    assignee: 'Sarah Wilson',
    tags: ['security', 'compliance', 'critical'],
    metrics: [
      { label: 'Vulnerabilities', value: 12 },
      { label: 'Coverage', value: 85, unit: '%' },
      { label: 'Risk Score', value: -30, unit: '%' },
    ],
    dependencies: ['Vendor Selection', 'Budget Approval'],
    actions: [
      {
        label: 'Unblock',
        onClick: () => console.log('Unblocking...'),
        variant: 'danger',
      },
      {
        label: 'View Issues',
        onClick: () => console.log('Viewing issues...'),
        variant: 'secondary',
      },
    ],
  },
  {
    id: '5',
    title: 'Customer Portal',
    description: 'Develop new customer portal with enhanced features and improved user experience.',
    status: 'in_progress',
    category: 'Product',
    priority: 'high',
    effort: 'significant',
    roi: 90,
    deadline: '2024-05-15',
    assignee: 'Alex Brown',
    tags: ['customer', 'ux', 'development'],
    metrics: [
      { label: 'User Satisfaction', value: 4.2, unit: '/5' },
      { label: 'Development', value: 60, unit: '%' },
      { label: 'Performance', value: 95, unit: '%' },
    ],
    dependencies: ['Design Approval', 'API Development'],
    actions: [
      {
        label: 'View Progress',
        onClick: () => console.log('Viewing progress...'),
        variant: 'primary',
      },
      {
        label: 'Add Update',
        onClick: () => console.log('Adding update...'),
        variant: 'secondary',
      },
    ],
  },
];

export const Default: Story = {
  args: {
    opportunities: mockOpportunities,
  },
};

export const NewOpportunities: Story = {
  args: {
    opportunities: mockOpportunities.filter(opp => opp.status === 'new'),
  },
};

export const InProgress: Story = {
  args: {
    opportunities: mockOpportunities.filter(opp => opp.status === 'in_progress'),
  },
};

export const Completed: Story = {
  args: {
    opportunities: mockOpportunities.filter(opp => opp.status === 'completed'),
  },
};

export const Blocked: Story = {
  args: {
    opportunities: mockOpportunities.filter(opp => opp.status === 'blocked'),
  },
};

export const HighPriority: Story = {
  args: {
    opportunities: mockOpportunities.filter(opp => opp.priority === 'high'),
  },
};

export const WithoutMetrics: Story = {
  args: {
    opportunities: mockOpportunities.map(opp => ({ ...opp, metrics: undefined })),
  },
};

export const WithoutDependencies: Story = {
  args: {
    opportunities: mockOpportunities.map(opp => ({ ...opp, dependencies: undefined })),
  },
};

export const MinimalActions: Story = {
  args: {
    opportunities: mockOpportunities.map(opp => ({
      ...opp,
      actions: [opp.actions[0]],
    })),
  },
};

export const CustomStyling: Story = {
  args: {
    opportunities: mockOpportunities,
    className: 'max-w-6xl mx-auto bg-gray-50 p-6 rounded-xl shadow-lg',
  },
}; 