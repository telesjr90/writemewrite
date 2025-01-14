import { fireEvent, render, screen } from '@testing-library/react';
import React from 'react';
import { TextContext } from '../../../../services/analysis/core/TextContext';
import { EmotionMap } from '../../../../services/analysis/nlp/SentimentAnalysis';
import { SentimentVisualization } from '../SentimentVisualization';

// Mock Recharts components
jest.mock('recharts', () => ({
  ResponsiveContainer: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="responsive-container">{children}</div>
  ),
  RadarChart: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="radar-chart">{children}</div>
  ),
  LineChart: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="line-chart">{children}</div>
  ),
  PolarGrid: () => <div data-testid="polar-grid" />,
  PolarAngleAxis: () => <div data-testid="polar-angle-axis" />,
  PolarRadiusAxis: () => <div data-testid="polar-radius-axis" />,
  Radar: () => <div data-testid="radar" />,
  CartesianGrid: () => <div data-testid="cartesian-grid" />,
  XAxis: () => <div data-testid="x-axis" />,
  YAxis: () => <div data-testid="y-axis" />,
  Tooltip: () => <div data-testid="tooltip" />,
  Legend: () => <div data-testid="legend" />,
  Line: () => <div data-testid="line" />,
}));

describe('SentimentVisualization', () => {
  const mockEmotions: EmotionMap = {
    joy: 0.8,
    sadness: 0.2,
    anger: 0.3,
    fear: 0.4,
    trust: 0.7,
    disgust: 0.1,
    anticipation: 0.6,
    surprise: 0.5,
  };

  const mockEmotionalArcs = [
    {
      timestamp: 1625097600000, // 2021-07-01
      emotions: { ...mockEmotions },
    },
    {
      timestamp: 1625184000000, // 2021-07-02
      emotions: {
        ...mockEmotions,
        joy: 0.9,
        sadness: 0.1,
      },
    },
    {
      timestamp: 1625270400000, // 2021-07-03
      emotions: {
        ...mockEmotions,
        anger: 0.8,
        fear: 0.7,
      },
    },
  ];

  const mockContext: TextContext = {
    scene: {
      type: 'battle',
      intensity: 0.8,
    },
    characters: {
      active: ['Hero', 'Villain'],
      relationships: {},
    },
    timeframe: {
      period: 'night',
      duration: '2 hours',
      significance: 0.7,
    },
    themes: ['conflict', 'revenge', 'justice'],
  };

  const mockOnTimeframeChange = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders all chart components', () => {
    render(
      <SentimentVisualization
        emotions={mockEmotions}
        emotionalArcs={mockEmotionalArcs}
        context={mockContext}
        onTimeframeChange={mockOnTimeframeChange}
      />
    );

    // Verify chart containers are rendered
    expect(screen.getAllByTestId('responsive-container')).toHaveLength(2);
    expect(screen.getByTestId('radar-chart')).toBeInTheDocument();
    expect(screen.getByTestId('line-chart')).toBeInTheDocument();
  });

  it('displays context information correctly', () => {
    render(
      <SentimentVisualization
        emotions={mockEmotions}
        emotionalArcs={mockEmotionalArcs}
        context={mockContext}
        onTimeframeChange={mockOnTimeframeChange}
      />
    );

    // Verify context information is displayed
    expect(screen.getByText('Scene:')).toBeInTheDocument();
    expect(screen.getByText(/battle \(Intensity: 80%\)/)).toBeInTheDocument();
    expect(screen.getByText('Characters:')).toBeInTheDocument();
    expect(screen.getByText('Hero, Villain')).toBeInTheDocument();
    expect(screen.getByText('Time:')).toBeInTheDocument();
    expect(screen.getByText('night (2 hours)')).toBeInTheDocument();
    expect(screen.getByText('Themes:')).toBeInTheDocument();
    expect(screen.getByText('conflict, revenge, justice')).toBeInTheDocument();
  });

  it('handles timeline navigation controls', () => {
    render(
      <SentimentVisualization
        emotions={mockEmotions}
        emotionalArcs={mockEmotionalArcs}
        context={mockContext}
        onTimeframeChange={mockOnTimeframeChange}
      />
    );

    // Test Earlier button
    fireEvent.click(screen.getByText('← Earlier'));
    expect(mockOnTimeframeChange).toHaveBeenCalled();

    // Test Zoom In button
    fireEvent.click(screen.getByText('Zoom In'));
    expect(mockOnTimeframeChange).toHaveBeenCalled();

    // Test Zoom Out button
    fireEvent.click(screen.getByText('Zoom Out'));
    expect(mockOnTimeframeChange).toHaveBeenCalled();

    // Test Later button
    fireEvent.click(screen.getByText('Later →'));
    expect(mockOnTimeframeChange).toHaveBeenCalled();
  });

  it('renders with partial context data', () => {
    const partialContext: TextContext = {
      scene: {
        type: 'battle',
        intensity: 0.8,
      },
      characters: null,
      timeframe: null,
      themes: null,
    };

    render(
      <SentimentVisualization
        emotions={mockEmotions}
        emotionalArcs={mockEmotionalArcs}
        context={partialContext}
        onTimeframeChange={mockOnTimeframeChange}
      />
    );

    // Verify only scene information is displayed
    expect(screen.getByText('Scene:')).toBeInTheDocument();
    expect(screen.getByText(/battle \(Intensity: 80%\)/)).toBeInTheDocument();
    expect(screen.queryByText('Characters:')).not.toBeInTheDocument();
    expect(screen.queryByText('Time:')).not.toBeInTheDocument();
    expect(screen.queryByText('Themes:')).not.toBeInTheDocument();
  });

  it('renders with empty emotional arcs', () => {
    render(
      <SentimentVisualization
        emotions={mockEmotions}
        emotionalArcs={[]}
        context={mockContext}
        onTimeframeChange={mockOnTimeframeChange}
      />
    );

    // Verify charts are still rendered
    expect(screen.getAllByTestId('responsive-container')).toHaveLength(2);
    expect(screen.getByTestId('radar-chart')).toBeInTheDocument();
    expect(screen.getByTestId('line-chart')).toBeInTheDocument();
  });

  it('renders without onTimeframeChange callback', () => {
    render(
      <SentimentVisualization
        emotions={mockEmotions}
        emotionalArcs={mockEmotionalArcs}
        context={mockContext}
      />
    );

    // Test timeline controls still work without callback
    fireEvent.click(screen.getByText('← Earlier'));
    fireEvent.click(screen.getByText('Zoom In'));
    fireEvent.click(screen.getByText('Zoom Out'));
    fireEvent.click(screen.getByText('Later →'));

    // Verify component doesn't crash
    expect(screen.getAllByTestId('responsive-container')).toHaveLength(2);
  });
});
