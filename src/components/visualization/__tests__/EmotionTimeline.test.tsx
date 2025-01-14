import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { EmotionTimeline } from '../EmotionTimeline';
import { Chart } from 'chart.js';

// Mock Chart.js
jest.mock('chart.js', () => ({
  Chart: jest.fn().mockImplementation(() => ({
    destroy: jest.fn(),
    update: jest.fn(),
    getDatasetMeta: jest.fn().mockReturnValue({
      data: [{ x: 0, y: 0 }]
    })
  })),
  registerables: []
}));

describe('EmotionTimeline', () => {
  const mockData = {
    emotions: [
      {
        timestamp: '2023-01-01T00:00:00Z',
        dominant: 'joy',
        intensity: 0.8,
        distribution: {
          joy: 0.8,
          sadness: 0.1,
          anger: 0.1
        }
      },
      {
        timestamp: '2023-01-01T01:00:00Z',
        dominant: 'sadness',
        intensity: 0.6,
        distribution: {
          joy: 0.2,
          sadness: 0.6,
          anger: 0.2
        }
      }
    ],
    arcs: [
      {
        start: '2023-01-01T00:00:00Z',
        end: '2023-01-01T01:00:00Z',
        emotion: 'joy',
        intensity: 0.7
      }
    ]
  };

  beforeEach(() => {
    (Chart as jest.Mock).mockClear();
  });

  it('renders without crashing', () => {
    render(<EmotionTimeline data={mockData} />);
    expect(screen.getByTestId('emotion-timeline')).toBeInTheDocument();
  });

  it('initializes Chart.js with correct data', () => {
    render(<EmotionTimeline data={mockData} />);
    
    const chartConstructor = Chart as jest.Mock;
    const [, config] = chartConstructor.mock.calls[0];
    
    expect(config.data.datasets.length).toBeGreaterThan(0);
    expect(config.options).toBeDefined();
  });

  it('updates chart when data changes', () => {
    const { rerender } = render(<EmotionTimeline data={mockData} />);
    
    const newData = {
      ...mockData,
      emotions: [
        ...mockData.emotions,
        {
          timestamp: '2023-01-01T02:00:00Z',
          dominant: 'anger',
          intensity: 0.7,
          distribution: {
            joy: 0.1,
            sadness: 0.2,
            anger: 0.7
          }
        }
      ]
    };
    
    rerender(<EmotionTimeline data={newData} />);
    
    const chart = (Chart as jest.Mock).mock.instances[0];
    expect(chart.update).toHaveBeenCalled();
  });

  it('handles point click events', () => {
    const handlePointClick = jest.fn();
    render(<EmotionTimeline data={mockData} onPointClick={handlePointClick} />);
    
    const chartConstructor = Chart as jest.Mock;
    const [, config] = chartConstructor.mock.calls[0];
    
    // Simulate click event
    config.options.onClick({
      chart: {
        getElementsAtEventForMode: () => [{
          datasetIndex: 0,
          index: 0
        }]
      }
    });
    
    expect(handlePointClick).toHaveBeenCalledWith(mockData.emotions[0]);
  });

  it('cleans up chart on unmount', () => {
    const { unmount } = render(<EmotionTimeline data={mockData} />);
    
    unmount();
    
    const chart = (Chart as jest.Mock).mock.instances[0];
    expect(chart.destroy).toHaveBeenCalled();
  });

  it('applies custom options', () => {
    const customOptions = {
      scales: {
        y: {
          min: 0,
          max: 1
        }
      }
    };
    
    render(<EmotionTimeline data={mockData} options={customOptions} />);
    
    const chartConstructor = Chart as jest.Mock;
    const [, config] = chartConstructor.mock.calls[0];
    
    expect(config.options.scales.y.min).toBe(0);
    expect(config.options.scales.y.max).toBe(1);
  });

  it('handles time range selection', () => {
    const handleRangeSelect = jest.fn();
    render(<EmotionTimeline data={mockData} onRangeSelect={handleRangeSelect} />);
    
    const chartConstructor = Chart as jest.Mock;
    const [, config] = chartConstructor.mock.calls[0];
    
    // Simulate range selection
    config.options.plugins.zoom.zoom.onZoomComplete({
      chart: {
        scales: {
          x: {
            min: '2023-01-01T00:00:00Z',
            max: '2023-01-01T01:00:00Z'
          }
        }
      }
    });
    
    expect(handleRangeSelect).toHaveBeenCalledWith({
      start: '2023-01-01T00:00:00Z',
      end: '2023-01-01T01:00:00Z'
    });
  });

  it('applies custom className', () => {
    render(<EmotionTimeline data={mockData} className="custom-class" />);
    expect(screen.getByTestId('emotion-timeline')).toHaveClass('custom-class');
  });

  it('forwards ref correctly', () => {
    const ref = React.createRef<HTMLCanvasElement>();
    render(<EmotionTimeline data={mockData} ref={ref} />);
    expect(ref.current).toBeInstanceOf(HTMLCanvasElement);
  });
}); 