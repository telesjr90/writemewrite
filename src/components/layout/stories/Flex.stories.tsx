import React from 'react';
import { Meta, Story } from '@storybook/react';
import { Flex } from '../Flex';
import { ThemeProvider } from '../../../styles/theme';

export default {
  title: 'Layout/Flex',
  component: Flex,
  decorators: [
    (Story) => (
      <ThemeProvider>
        <Story />
      </ThemeProvider>
    ),
  ],
} as Meta;

const FlexItem = ({ children }: { children: React.ReactNode }) => (
  <div
    style={{
      padding: '20px',
      background: '#f0f0f0',
      border: '1px solid #e0e0e0',
    }}
  >
    {children}
  </div>
);

const Template: Story = (args) => <Flex {...args} />;

export const Basic = Template.bind({});
Basic.args = {
  gap: 'md',
  children: (
    <>
      <FlexItem>Item 1</FlexItem>
      <FlexItem>Item 2</FlexItem>
      <FlexItem>Item 3</FlexItem>
    </>
  ),
};

export const Column = Template.bind({});
Column.args = {
  direction: 'column',
  gap: 'md',
  children: (
    <>
      <FlexItem>Item 1</FlexItem>
      <FlexItem>Item 2</FlexItem>
      <FlexItem>Item 3</FlexItem>
    </>
  ),
};

export const WithWrap = Template.bind({});
WithWrap.args = {
  wrap: 'wrap',
  gap: 'md',
  children: (
    <>
      <FlexItem>Item 1</FlexItem>
      <FlexItem>Item 2</FlexItem>
      <FlexItem>Item 3</FlexItem>
      <FlexItem>Item 4</FlexItem>
      <FlexItem>Item 5</FlexItem>
      <FlexItem>Item 6</FlexItem>
    </>
  ),
};

export const JustifyContent = Template.bind({});
JustifyContent.args = {
  justify: 'space-between',
  children: (
    <>
      <FlexItem>Item 1</FlexItem>
      <FlexItem>Item 2</FlexItem>
      <FlexItem>Item 3</FlexItem>
    </>
  ),
};

export const AlignItems = Template.bind({});
AlignItems.args = {
  align: 'center',
  height: '200px',
  style: { background: '#f8f9fa' },
  children: (
    <>
      <FlexItem>Item 1</FlexItem>
      <FlexItem>Item 2</FlexItem>
      <FlexItem>Item 3</FlexItem>
    </>
  ),
};

export const ResponsiveDirection = Template.bind({});
ResponsiveDirection.args = {
  direction: { base: 'column', md: 'row' },
  gap: 'md',
  children: (
    <>
      <FlexItem>Item 1</FlexItem>
      <FlexItem>Item 2</FlexItem>
      <FlexItem>Item 3</FlexItem>
    </>
  ),
};

export const WithFlexProps = Template.bind({});
WithFlexProps.args = {
  gap: 'md',
  children: (
    <>
      <FlexItem>Fixed Width</FlexItem>
      <Flex flex="1">
        <FlexItem>Flexible Width</FlexItem>
      </Flex>
      <FlexItem>Fixed Width</FlexItem>
    </>
  ),
}; 