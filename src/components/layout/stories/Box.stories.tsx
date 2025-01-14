import React from 'react';
import { Meta, Story } from '@storybook/react';
import { Box } from '../Box';
import { ThemeProvider } from '../../../styles/theme';

export default {
  title: 'Layout/Box',
  component: Box,
  decorators: [
    (Story) => (
      <ThemeProvider>
        <Story />
      </ThemeProvider>
    ),
  ],
} as Meta;

const Template: Story = (args) => <Box {...args} />;

export const Basic = Template.bind({});
Basic.args = {
  children: 'Basic Box',
  p: 'md',
  bg: '#f0f0f0',
};

export const WithMargin = Template.bind({});
WithMargin.args = {
  children: 'Box with Margin',
  m: 'lg',
  p: 'md',
  bg: '#e0e0e0',
};

export const WithBorder = Template.bind({});
WithBorder.args = {
  children: 'Box with Border',
  p: 'md',
  border: '1px solid #ccc',
  borderRadius: 'md',
};

export const WithShadow = Template.bind({});
WithShadow.args = {
  children: 'Box with Shadow',
  p: 'lg',
  shadow: 'md',
  bg: 'white',
};

export const WithDimensions = Template.bind({});
WithDimensions.args = {
  children: 'Box with Dimensions',
  width: '200px',
  height: '100px',
  p: 'md',
  bg: '#e0e0e0',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
};

export const WithPosition = Template.bind({});
WithPosition.args = {
  children: 'Positioned Box',
  position: 'relative',
  top: '20px',
  left: '20px',
  p: 'md',
  bg: '#f0f0f0',
};

export const Responsive = Template.bind({});
Responsive.args = {
  children: 'Responsive Box',
  width: { base: '100%', md: '50%', lg: '33%' },
  p: { base: 'sm', md: 'md', lg: 'lg' },
  bg: '#e0e0e0',
}; 