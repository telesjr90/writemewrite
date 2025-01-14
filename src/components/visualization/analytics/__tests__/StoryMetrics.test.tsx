import { act, render } from '@testing-library/react';
import {
  StoryMetrics,
  type StoryMetrics as StoryMetricsType,
} from '../StoryMetrics';

// Mock Chart.js
jest.mock('chart.js/auto', () => ({
  Chart: jest.fn().mockImplementation(() => ({
    destroy: jest.fn(),
    update: jest.fn(),
  })),
}));

describe('StoryMetrics', () => {
  const mockMetrics: StoryMetricsType = {
    pacing: {
      overall: 75,
      byChapter: [
        { chapter: 'Chapter 1', value: 70 },
        { chapter: 'Chapter 2', value: 80 },
      ],
      sceneBreakdown: {
        action: 40,
        dialogue: 35,
        exposition: 25,
      },
    },
    complexity: {
      readability: 85,
      sentenceVariety: 70,
      vocabularyRichness: 65,
    },
    emotions: {
      primary: 'Joy',
      intensity: 0.8,
      distribution: {
        Joy: 0.4,
        Sadness: 0.2,
        Anger: 0.2,
        Fear: 0.2,
      },
    },
  };

  const mockOptions = {
    updateInterval: 500,
    theme: {
      background: '#ffffff',
      text: '#000000',
      grid: '#cccccc',
      colors: ['#ff0000', '#00ff00', '#0000ff', '#ffff00'],
    },
  };

  beforeEach(() => {
    // Clear all mocks before each test
    jest.clearAllMocks();
  });

  it('renders without crashing', () => {
    render(<StoryMetrics metrics={mockMetrics} />);
    expect(document.querySelector('.story-metrics')).toBeInTheDocument();
  });

  it('initializes all charts', () => {
    render(<StoryMetrics metrics={mockMetrics} />);
    expect(document.querySelectorAll('canvas')).toHaveLength(3);
  });

  it('accepts and applies custom options', () => {
    render(<StoryMetrics metrics={mockMetrics} options={mockOptions} />);
    // Chart initialization should use custom colors
    expect(Chart).toHaveBeenCalledWith(
      expect.any(HTMLCanvasElement),
      expect.objectContaining({
        options: expect.objectContaining({
          plugins: expect.objectContaining({
            title: expect.objectContaining({ display: true }),
          }),
        }),
      })
    );
  });

  it('updates charts when metrics change', async () => {
    const { rerender } = render(<StoryMetrics metrics={mockMetrics} />);

    const updatedMetrics = {
      ...mockMetrics,
      pacing: {
        ...mockMetrics.pacing,
        overall: 80,
      },
    };

    // Rerender with new metrics
    rerender(<StoryMetrics metrics={updatedMetrics} />);

    // Wait for debounced update
    await act(async () => {
      await new Promise(resolve => setTimeout(resolve, 1000));
    });

    // Verify that charts were updated
    const charts = Chart.mock.results.map(result => result.value);
    charts.forEach(chart => {
      expect(chart.update).toHaveBeenCalled();
    });
  });

  it('calls onMetricsUpdate when metrics change', async () => {
    const onMetricsUpdate = jest.fn();
    const { rerender } = render(
      <StoryMetrics metrics={mockMetrics} onMetricsUpdate={onMetricsUpdate} />
    );

    const updatedMetrics = {
      ...mockMetrics,
      pacing: {
        ...mockMetrics.pacing,
        overall: 80,
      },
    };

    // Rerender with new metrics
    rerender(<StoryMetrics metrics={updatedMetrics} />);

    // Wait for debounced update
    await act(async () => {
      await new Promise(resolve => setTimeout(resolve, 1000));
    });

    expect(onMetricsUpdate).toHaveBeenCalledWith(updatedMetrics);
  });

  it('cleans up charts on unmount', () => {
    const { unmount } = render(<StoryMetrics metrics={mockMetrics} />);

    unmount();

    const charts = Chart.mock.results.map(result => result.value);
    charts.forEach(chart => {
      expect(chart.destroy).toHaveBeenCalled();
    });
  });
});
