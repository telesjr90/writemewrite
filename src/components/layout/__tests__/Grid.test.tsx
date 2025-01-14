import React from 'react';
import { render, screen } from '@testing-library/react';
import { Grid } from '../Grid';
import { ThemeProvider } from '../../../styles/theme';

describe('Grid', () => {
  const renderWithTheme = (ui: React.ReactElement) => {
    return render(
      <ThemeProvider>
        {ui}
      </ThemeProvider>
    );
  };

  it('renders children correctly', () => {
    renderWithTheme(
      <Grid>
        <div>Item 1</div>
        <div>Item 2</div>
      </Grid>
    );
    expect(screen.getByText('Item 1')).toBeInTheDocument();
    expect(screen.getByText('Item 2')).toBeInTheDocument();
  });

  it('applies columns prop correctly', () => {
    renderWithTheme(
      <Grid columns={3} data-testid="grid">
        <div>Item 1</div>
        <div>Item 2</div>
        <div>Item 3</div>
      </Grid>
    );
    const grid = screen.getByTestId('grid');
    expect(grid).toHaveStyle({
      display: 'grid',
      gridTemplateColumns: 'repeat(3, 1fr)',
    });
  });

  it('applies gap prop correctly', () => {
    renderWithTheme(
      <Grid gap="lg" data-testid="grid">
        <div>Item 1</div>
        <div>Item 2</div>
      </Grid>
    );
    const grid = screen.getByTestId('grid');
    expect(grid).toHaveStyle({ gap: '1rem' });
  });

  it('applies rowGap and columnGap props correctly', () => {
    renderWithTheme(
      <Grid rowGap="lg" columnGap="md" data-testid="grid">
        <div>Item 1</div>
        <div>Item 2</div>
      </Grid>
    );
    const grid = screen.getByTestId('grid');
    expect(grid).toHaveStyle({
      rowGap: '1rem',
      columnGap: '0.75rem',
    });
  });

  it('applies custom className correctly', () => {
    renderWithTheme(
      <Grid className="custom-class" data-testid="grid">
        <div>Item 1</div>
      </Grid>
    );
    const grid = screen.getByTestId('grid');
    expect(grid).toHaveClass('grid', 'custom-class');
  });

  it('applies responsive columns correctly', () => {
    renderWithTheme(
      <Grid
        columns={{ base: 1, sm: 2, md: 3, lg: 4 }}
        data-testid="grid"
      >
        <div>Item 1</div>
        <div>Item 2</div>
        <div>Item 3</div>
        <div>Item 4</div>
      </Grid>
    );
    const grid = screen.getByTestId('grid');
    expect(grid).toHaveStyle({
      display: 'grid',
      gridTemplateColumns: 'repeat(1, 1fr)',
    });
  });

  it('applies autoFlow prop correctly', () => {
    renderWithTheme(
      <Grid autoFlow="dense" data-testid="grid">
        <div>Item 1</div>
        <div>Item 2</div>
      </Grid>
    );
    const grid = screen.getByTestId('grid');
    expect(grid).toHaveStyle({ gridAutoFlow: 'dense' });
  });
}); 