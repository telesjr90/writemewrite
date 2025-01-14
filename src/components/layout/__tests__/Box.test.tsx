import React from 'react';
import { render, screen } from '@testing-library/react';
import { Box } from '../Box';
import { ThemeProvider } from '../../../styles/theme';

describe('Box', () => {
  const renderWithTheme = (ui: React.ReactElement) => {
    return render(
      <ThemeProvider>
        {ui}
      </ThemeProvider>
    );
  };

  it('renders children correctly', () => {
    renderWithTheme(<Box>Test Content</Box>);
    expect(screen.getByText('Test Content')).toBeInTheDocument();
  });

  it('applies margin props correctly', () => {
    renderWithTheme(<Box m="lg" data-testid="box">Test Content</Box>);
    const box = screen.getByTestId('box');
    expect(box).toHaveStyle({ margin: '1rem' });
  });

  it('applies padding props correctly', () => {
    renderWithTheme(<Box p="md" data-testid="box">Test Content</Box>);
    const box = screen.getByTestId('box');
    expect(box).toHaveStyle({ padding: '0.75rem' });
  });

  it('applies background color correctly', () => {
    renderWithTheme(<Box bg="#ff0000" data-testid="box">Test Content</Box>);
    const box = screen.getByTestId('box');
    expect(box).toHaveStyle({ backgroundColor: '#ff0000' });
  });

  it('applies custom className correctly', () => {
    renderWithTheme(<Box className="custom-class" data-testid="box">Test Content</Box>);
    const box = screen.getByTestId('box');
    expect(box).toHaveClass('box', 'custom-class');
  });

  it('applies position props correctly', () => {
    renderWithTheme(
      <Box
        position="absolute"
        top="10px"
        right="20px"
        bottom="30px"
        left="40px"
        data-testid="box"
      >
        Test Content
      </Box>
    );
    const box = screen.getByTestId('box');
    expect(box).toHaveStyle({
      position: 'absolute',
      top: '10px',
      right: '20px',
      bottom: '30px',
      left: '40px',
    });
  });

  it('applies dimension props correctly', () => {
    renderWithTheme(
      <Box
        width="100px"
        height="200px"
        minWidth="50px"
        maxWidth="150px"
        minHeight="100px"
        maxHeight="300px"
        data-testid="box"
      >
        Test Content
      </Box>
    );
    const box = screen.getByTestId('box');
    expect(box).toHaveStyle({
      width: '100px',
      height: '200px',
      minWidth: '50px',
      maxWidth: '150px',
      minHeight: '100px',
      maxHeight: '300px',
    });
  });
}); 