import { render, screen } from '@testing-library/react';
import React from 'react';
import { ThemeEvolution } from '../ThemeEvolution';

// Mock Chart.js components
jest.mock('chart.js');
jest.mock('react-chartjs-2', () => ({
  Line: () => <div data-testid="mock-line-chart">Line Chart</div>,
}));

const mockData = {
  id: 'test-themes',
  data: {
    themes: [
      {
        id: 'theme1',
        name: 'Love',
        color: '#ff0000',
        dataPoints: [
          { position: 0, strength: 20 },
          { position: 50, strength: 60 },
          { position: 100, strength: 80 },
        ],
      },
      {
        id: 'theme2',
        name: 'Redemption',
        color: '#00ff00',
        dataPoints: [
          { position: 0, strength: 10 },
          { position: 50, strength: 40 },
          { position: 100, strength: 90 },
        ],
      },
    ],
    segments: 3,
  },
  metadata: {
    source: 'test',
  },
};

describe('ThemeEvolution', () => {
  it('renders with loading state', () => {
    render(
      <ThemeEvolution
        data={mockData}
        isLoading={true}
      />
    );

    expect(screen.getAllByTestId(/skeleton/i)).toHaveLength(3);
  });

  it('renders with error state', () => {
    render(
      <ThemeEvolution
        data={mockData}
        error="Test error message"
      />
    );

    expect(screen.getByText('Test error message')).toBeInTheDocument();
  });

  it('renders the chart component', () => {
    render(
      <ThemeEvolution
        data={mockData}
      />
    );

    expect(screen.getByTestId('mock-line-chart')).toBeInTheDocument();
  });

  it('renders with correct title and description', () => {
    render(
      <ThemeEvolution
        data={mockData}
      />
    );

    expect(screen.getByText('Theme Evolution Analysis')).toBeInTheDocument();
    expect(screen.getByText('Visualization of how different themes develop and interact throughout the story')).toBeInTheDocument();
  });

  it('renders with correct dimensions', () => {
    render(
      <ThemeEvolution
        data={mockData}
      />
    );

    const container = screen.getByTestId('visualization-theme-evolution');
    expect(container.parentElement).toHaveStyle({ height: '400px', width: '100%' });
  });

  it('applies accessibility attributes', () => {
    render(
      <ThemeEvolution
        data={mockData}
      />
    );

    const visualization = screen.getByTestId('visualization-theme-evolution');
    expect(visualization).toHaveAttribute('role', 'img');
    expect(visualization).toHaveAttribute('aria-label', 'theme-evolution visualization for Theme Evolution Analysis');
  });
});
