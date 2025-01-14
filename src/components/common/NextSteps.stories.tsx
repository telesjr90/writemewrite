import type { Meta, StoryObj } from '@storybook/react';
import { NextSteps } from './NextSteps';

const meta: Meta<typeof NextSteps> = {
  title: 'Components/NextSteps',
  component: NextSteps,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
  },
};

export default meta;
type Story = StoryObj<typeof NextSteps>;

const mockSteps = [
  {
    id: '1',
    title: 'Getting Started',
    description: 'Set up your initial project configuration',
    status: 'pending',
    progress: 0,
    priority: 'high',
    helpContent: {
      tips: [
        'Make sure to read the documentation first',
        'Check system requirements',
        'Back up existing data',
      ],
      examples: [
        'Example configuration file',
        'Basic project structure',
      ],
      videoUrl: 'https://example.com/getting-started',
    },
    actions: [
      { label: 'View Documentation', onClick: () => console.log('View docs') },
      { label: 'Download Template', onClick: () => console.log('Download') },
    ],
  },
  {
    id: '2',
    title: 'Project Setup',
    description: 'Configure your development environment',
    status: 'in_progress',
    progress: 60,
    priority: 'medium',
    dependencies: ['1'],
    helpContent: {
      tips: [
        'Install required dependencies',
        'Set up version control',
      ],
      examples: [
        'Development environment checklist',
      ],
    },
  },
  {
    id: '3',
    title: 'Basic Implementation',
    description: 'Implement core functionality',
    status: 'blocked',
    progress: 30,
    priority: 'high',
    dependencies: ['2'],
  },
  {
    id: '4',
    title: 'Testing',
    description: 'Set up and run initial tests',
    status: 'completed',
    progress: 100,
    priority: 'medium',
    dependencies: ['3'],
  },
];

export const Default: Story = {
  args: {
    steps: mockSteps,
    onStepComplete: (stepId: string) => console.log('Complete step:', stepId),
    onStepStart: (stepId: string) => console.log('Start step:', stepId),
  },
};

export const Empty: Story = {
  args: {
    steps: [],
    onStepComplete: () => {},
    onStepStart: () => {},
  },
};

export const WithoutHelp: Story = {
  args: {
    steps: mockSteps.map(step => ({ ...step, helpContent: undefined })),
    onStepComplete: () => {},
    onStepStart: () => {},
  },
};

export const AllPending: Story = {
  args: {
    steps: mockSteps.map(step => ({ ...step, status: 'pending', progress: 0 })),
    onStepComplete: () => {},
    onStepStart: () => {},
  },
};

export const AllInProgress: Story = {
  args: {
    steps: mockSteps.map(step => ({ ...step, status: 'in_progress', progress: 50 })),
    onStepComplete: () => {},
    onStepStart: () => {},
  },
};

export const AllCompleted: Story = {
  args: {
    steps: mockSteps.map(step => ({ ...step, status: 'completed', progress: 100 })),
    onStepComplete: () => {},
    onStepStart: () => {},
  },
};

export const WithoutDependencies: Story = {
  args: {
    steps: mockSteps.map(step => ({ ...step, dependencies: undefined })),
    onStepComplete: () => {},
    onStepStart: () => {},
  },
};

export const CustomClassName: Story = {
  args: {
    steps: mockSteps,
    className: 'custom-next-steps p-4 bg-gray-50 rounded-lg',
    onStepComplete: () => {},
    onStepStart: () => {},
  },
}; 