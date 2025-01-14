import React from 'react';
import { render, screen } from '@testing-library/react';
import { Container } from '../Container';
import { ThemeProvider } from '../../../styles/theme';

describe('Container', () => {
  const renderWithTheme = (ui: React.ReactElement) => {
    return render(
      <ThemeProvider>
        {ui}
      </ThemeProvider>
    );
  };

  it('renders children correctly', () => {
    renderWithTheme(<Container>Test Content</Container>);
    expect(screen.getByText('Test Content')).toBeInTheDocument();
  });

  it('applies maxWidth prop correctly', () => {
    renderWithTheme(
      <Container maxWidth="sm" data-testid="container">
        Test Content
      </Container>
    );
    const container = screen.getByTestId('container');
    expect(container).toHaveStyle({ maxWidth: '640px' });
  });

  it('applies padding prop correctly', () => {
    renderWithTheme(
      <Container padding="lg" data-testid="container">
        Test Content
      </Container>
    );
    const container = screen.getByTestId('container');
    expect(container).toHaveStyle({ padding: '1rem' });
  });

  it('applies custom className correctly', () => {
    renderWithTheme(
      <Container className="custom-class" data-testid="container">
        Test Content
      </Container>
    );
    const container = screen.getByTestId('container');
    expect(container).toHaveClass('container', 'custom-class');
  });

  it('centers content by default', () => {
    renderWithTheme(
      <Container data-testid="container">
        Test Content
      </Container>
    );
    const container = screen.getByTestId('container');
    expect(container).toHaveStyle({
      marginLeft: 'auto',
      marginRight: 'auto',
    });
  });

  it('disables centering when center prop is false', () => {
    renderWithTheme(
      <Container center={false} data-testid="container">
        Test Content
      </Container>
    );
    const container = screen.getByTestId('container');
    expect(container).not.toHaveStyle({
      marginLeft: 'auto',
      marginRight: 'auto',
    });
  });
}); 