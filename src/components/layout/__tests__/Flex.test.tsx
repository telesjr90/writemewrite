import React from 'react';
import { render, screen } from '@testing-library/react';
import { Flex } from '../Flex';
import { ThemeProvider } from '../../../styles/theme';

describe('Flex', () => {
  const renderWithTheme = (ui: React.ReactElement) => {
    return render(
      <ThemeProvider>
        {ui}
      </ThemeProvider>
    );
  };

  it('renders children correctly', () => {
    renderWithTheme(
      <Flex>
        <div>Item 1</div>
        <div>Item 2</div>
      </Flex>
    );
    expect(screen.getByText('Item 1')).toBeInTheDocument();
    expect(screen.getByText('Item 2')).toBeInTheDocument();
  });

  it('applies direction prop correctly', () => {
    renderWithTheme(
      <Flex direction="column" data-testid="flex">
        <div>Item 1</div>
        <div>Item 2</div>
      </Flex>
    );
    const flex = screen.getByTestId('flex');
    expect(flex).toHaveStyle({ flexDirection: 'column' });
  });

  it('applies wrap prop correctly', () => {
    renderWithTheme(
      <Flex wrap="wrap" data-testid="flex">
        <div>Item 1</div>
        <div>Item 2</div>
      </Flex>
    );
    const flex = screen.getByTestId('flex');
    expect(flex).toHaveStyle({ flexWrap: 'wrap' });
  });

  it('applies justify prop correctly', () => {
    renderWithTheme(
      <Flex justify="space-between" data-testid="flex">
        <div>Item 1</div>
        <div>Item 2</div>
      </Flex>
    );
    const flex = screen.getByTestId('flex');
    expect(flex).toHaveStyle({ justifyContent: 'space-between' });
  });

  it('applies align prop correctly', () => {
    renderWithTheme(
      <Flex align="center" data-testid="flex">
        <div>Item 1</div>
        <div>Item 2</div>
      </Flex>
    );
    const flex = screen.getByTestId('flex');
    expect(flex).toHaveStyle({ alignItems: 'center' });
  });

  it('applies gap prop correctly', () => {
    renderWithTheme(
      <Flex gap="lg" data-testid="flex">
        <div>Item 1</div>
        <div>Item 2</div>
      </Flex>
    );
    const flex = screen.getByTestId('flex');
    expect(flex).toHaveStyle({ gap: '1rem' });
  });

  it('applies custom className correctly', () => {
    renderWithTheme(
      <Flex className="custom-class" data-testid="flex">
        <div>Item 1</div>
      </Flex>
    );
    const flex = screen.getByTestId('flex');
    expect(flex).toHaveClass('flex', 'custom-class');
  });

  it('applies responsive direction correctly', () => {
    renderWithTheme(
      <Flex
        direction={{ base: 'column', md: 'row' }}
        data-testid="flex"
      >
        <div>Item 1</div>
        <div>Item 2</div>
      </Flex>
    );
    const flex = screen.getByTestId('flex');
    expect(flex).toHaveStyle({ flexDirection: 'column' });
  });

  it('applies flex prop correctly', () => {
    renderWithTheme(
      <Flex flex="1" data-testid="flex">
        <div>Item 1</div>
      </Flex>
    );
    const flex = screen.getByTestId('flex');
    expect(flex).toHaveStyle({ flex: '1' });
  });
}); 