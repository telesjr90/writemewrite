import type { Meta, StoryObj } from '@storybook/react';
import { Progress } from './Progress';

const meta: Meta<typeof Progress> = {
  title: 'Components/Progress',
  component: Progress,
  tags: ['autodocs'],
  argTypes: {
    value: {
      control: { type: 'range', min: 0, max: 100 },
    },
    max: {
      control: { type: 'number' },
    },
    size: {
      control: { type: 'select' },
      options: ['sm', 'md', 'lg', 'xl'],
    },
    variant: {
      control: { type: 'select' },
      options: ['default', 'primary', 'success', 'warning', 'error'],
    },
    animation: {
      control: { type: 'select' },
      options: ['default', 'pulse', 'shimmer'],
    },
    indeterminate: {
      control: { type: 'boolean' },
    },
    showValue: {
      control: { type: 'boolean' },
    },
    label: {
      control: { type: 'text' },
    },
  },
};

export default meta;
type Story = StoryObj<typeof Progress>;

export const Default: Story = {
  args: {
    value: 50,
    max: 100,
    showValue: true,
  },
};

export const WithLabel: Story = {
  args: {
    value: 75,
    label: 'Loading...',
    showValue: true,
  },
};

export const Sizes: Story = {
  render: () => (
    <div className="space-y-4">
      <Progress size="sm" value={75} label="Small" />
      <Progress size="md" value={75} label="Medium" />
      <Progress size="lg" value={75} label="Large" />
      <Progress size="xl" value={75} label="Extra Large" />
    </div>
  ),
};

export const Variants: Story = {
  render: () => (
    <div className="space-y-4">
      <Progress variant="default" value={75} label="Default" />
      <Progress variant="primary" value={75} label="Primary" />
      <Progress variant="success" value={75} label="Success" />
      <Progress variant="warning" value={75} label="Warning" />
      <Progress variant="error" value={75} label="Error" />
    </div>
  ),
};

export const Animations: Story = {
  render: () => (
    <div className="space-y-4">
      <Progress animation="default" value={75} label="Default" />
      <Progress animation="pulse" value={75} label="Pulse" />
      <Progress animation="shimmer" value={75} label="Shimmer" />
    </div>
  ),
};

export const Indeterminate: Story = {
  args: {
    indeterminate: true,
    label: 'Loading...',
  },
};

export const Interactive: Story = {
  args: {
    value: 75,
    showValue: true,
    label: 'Progress',
    variant: 'primary',
    size: 'md',
    animation: 'default',
  },
}; 