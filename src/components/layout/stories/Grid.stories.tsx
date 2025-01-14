import React from 'react';
import { Meta, Story } from '@storybook/react';
import { Grid } from '../Grid';
import { ThemeProvider } from '../../../styles/theme';

export default {
  title: 'Layout/Grid',
  component: Grid,
  decorators: [
    (Story) => (
      <ThemeProvider>
        <Story />
      </ThemeProvider>
    ),
  ],
} as Meta;

const GridItem = ({ children }: { children: React.ReactNode }) => (
  <div
    style={{
      padding: '20px',
      background: '#f0f0f0',
      border: '1px solid #e0e0e0',
      textAlign: 'center',
    }}
  >
    {children}
  </div>
);

const Template: Story = (args) => <Grid {...args} />;

export const Basic = Template.bind({});
Basic.args = {
  columns: 3,
  gap: 'md',
  children: (
    <>
      <GridItem>Item 1</GridItem>
      <GridItem>Item 2</GridItem>
      <GridItem>Item 3</GridItem>
      <GridItem>Item 4</GridItem>
      <GridItem>Item 5</GridItem>
      <GridItem>Item 6</GridItem>
    </>
  ),
};

export const ResponsiveColumns = Template.bind({});
ResponsiveColumns.args = {
  columns: { base: 1, sm: 2, md: 3, lg: 4 },
  gap: 'md',
  children: (
    <>
      <GridItem>Item 1</GridItem>
      <GridItem>Item 2</GridItem>
      <GridItem>Item 3</GridItem>
      <GridItem>Item 4</GridItem>
      <GridItem>Item 5</GridItem>
      <GridItem>Item 6</GridItem>
      <GridItem>Item 7</GridItem>
      <GridItem>Item 8</GridItem>
    </>
  ),
};

export const WithDifferentGaps = Template.bind({});
WithDifferentGaps.args = {
  columns: 3,
  rowGap: 'lg',
  columnGap: 'sm',
  children: (
    <>
      <GridItem>Item 1</GridItem>
      <GridItem>Item 2</GridItem>
      <GridItem>Item 3</GridItem>
      <GridItem>Item 4</GridItem>
      <GridItem>Item 5</GridItem>
      <GridItem>Item 6</GridItem>
    </>
  ),
};

export const DenseAutoFlow = Template.bind({});
DenseAutoFlow.args = {
  columns: 3,
  gap: 'md',
  autoFlow: 'dense',
  children: (
    <>
      <GridItem>Item 1</GridItem>
      <GridItem>Item 2</GridItem>
      <GridItem>Item 3</GridItem>
      <GridItem>Item 4</GridItem>
      <GridItem>Item 5</GridItem>
      <GridItem>Item 6</GridItem>
    </>
  ),
};

export const ResponsiveGap = Template.bind({});
ResponsiveGap.args = {
  columns: 3,
  gap: { base: 'sm', md: 'md', lg: 'lg' },
  children: (
    <>
      <GridItem>Item 1</GridItem>
      <GridItem>Item 2</GridItem>
      <GridItem>Item 3</GridItem>
      <GridItem>Item 4</GridItem>
      <GridItem>Item 5</GridItem>
      <GridItem>Item 6</GridItem>
    </>
  ),
}; 