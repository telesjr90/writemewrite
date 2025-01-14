import React from 'react';
import { Meta, Story } from '@storybook/react';
import { Container } from '../Container';
import { ThemeProvider } from '../../../styles/theme';

export default {
  title: 'Layout/Container',
  component: Container,
  decorators: [
    (Story) => (
      <ThemeProvider>
        <Story />
      </ThemeProvider>
    ),
  ],
} as Meta;

const Template: Story = (args) => <Container {...args} />;

export const Basic = Template.bind({});
Basic.args = {
  children: (
    <div style={{ padding: '20px', background: '#f0f0f0' }}>
      Basic Container Content
    </div>
  ),
};

export const WithMaxWidth = Template.bind({});
WithMaxWidth.args = {
  maxWidth: 'sm',
  children: (
    <div style={{ padding: '20px', background: '#f0f0f0' }}>
      Container with Small Max Width
    </div>
  ),
};

export const WithPadding = Template.bind({});
WithPadding.args = {
  padding: 'lg',
  children: (
    <div style={{ background: '#f0f0f0' }}>
      Container with Large Padding
    </div>
  ),
};

export const NotCentered = Template.bind({});
NotCentered.args = {
  center: false,
  children: (
    <div style={{ padding: '20px', background: '#f0f0f0' }}>
      Non-centered Container Content
    </div>
  ),
};

export const ResponsivePadding = Template.bind({});
ResponsivePadding.args = {
  padding: { base: 'sm', md: 'md', lg: 'lg' },
  children: (
    <div style={{ background: '#f0f0f0' }}>
      Container with Responsive Padding
    </div>
  ),
};

export const WithBackground = Template.bind({});
WithBackground.args = {
  maxWidth: 'md',
  padding: 'lg',
  style: { background: '#f8f9fa' },
  children: (
    <div style={{ padding: '20px', background: '#e9ecef' }}>
      Container with Background Color
    </div>
  ),
}; 