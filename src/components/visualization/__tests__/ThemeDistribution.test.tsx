import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { ThemeDistribution } from '../ThemeDistribution';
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

describe('ThemeDistribution', () => {
  const mockData = {
    themes: [
      {
        name: 'Love',
        prominence: 0.8,
        occurrences: [
          {
            timestamp: '2023-01-01T00:00:00Z',
            strength: 0.7
          }
        ]
      },
      {
        name: 'Betrayal',
        prominence: 0.6,
        occurrences: [
          {
            timestamp: '2023-01-01T01:00:00Z',
            strength: 0.5
          }
        ]
      }
    ],
    distribution: {
      'Love': 0.4,
      'Betrayal': 0.3,
      'Redemption': 0.3
    }
  };

  beforeEach(() => {
    (Chart as jest.Mock).mockClear();
  });

  it('renders without crashing', () => {
    render(<ThemeDistribution data={mockData} />);
    expect(screen.getByTestId('theme-distribution')).toBeInTheDocument();
  });

  it('initializes Chart.js with correct data', () => {
    render(<ThemeDistribution data={mockData} />);
    
    const chartConstructor = Chart as jest.Mock;
    const [, config] = chartConstructor.mock.calls[0];
    
    expect(config.data.labels).toContain('Love');
    expect(config.data.labels).toContain('Betrayal');
    expect(config.data.datasets.length).toBe(1);
    expect(config.options).toBeDefined();
  });

  it('updates chart when data changes', () => {
    const { rerender } = render(<ThemeDistribution data={mockData} />);
    
    const newData = {
      ...mockData,
      themes: [
        ...mockData.themes,
        {
          name: 'Redemption',
          prominence: 0.4,
          occurrences: [
            {
              timestamp: '2023-01-01T02:00:00Z',
              strength: 0.3
            }
          ]
        }
      ]
    };
    
    rerender(<ThemeDistribution data={newData} />);
    
    const chart = (Chart as jest.Mock).mock.instances[0];
    expect(chart.update).toHaveBeenCalled();
  });

  it('handles theme click events', () => {
    const handleThemeClick = jest.fn();
    render(<ThemeDistribution data={mockData} onThemeClick={handleThemeClick} />);
    
    const chartConstructor = Chart as jest.Mock;
    const [, config] = chartConstructor.mock.calls[0];
    
    // Simulate click event
    config.options.onClick({
      chart: {
        getElementsAtEventForMode: () => [{
          index: 0
        }]
      }
    });
    
    expect(handleThemeClick).toHaveBeenCalledWith(mockData.themes[0]);
  });

  it('cleans up chart on unmount', () => {
    const { unmount } = render(<ThemeDistribution data={mockData} />);
    
    unmount();
    
    const chart = (Chart as jest.Mock).mock.instances[0];
    expect(chart.destroy).toHaveBeenCalled();
  });

  it('applies custom options', () => {
    const customOptions = {
      scales: {
        r: {
          min: 0,
          max: 1
        }
      }
    };
    
    render(<ThemeDistribution data={mockData} options={customOptions} />);
    
    const chartConstructor = Chart as jest.Mock;
    const [, config] = chartConstructor.mock.calls[0];
    
    expect(config.options.scales.r.min).toBe(0);
    expect(config.options.scales.r.max).toBe(1);
  });

  it('handles theme hover events', () => {
    const handleThemeHover = jest.fn();
    render(<ThemeDistribution data={mockData} onThemeHover={handleThemeHover} />);
    
    const chartConstructor = Chart as jest.Mock;
    const [, config] = chartConstructor.mock.calls[0];
    
    // Simulate hover event
    config.options.onHover({
      chart: {
        getElementsAtEventForMode: () => [{
          index: 0
        }]
      }
    });
    
    expect(handleThemeHover).toHaveBeenCalledWith(mockData.themes[0]);
  });

  it('applies custom colors', () => {
    const colors = ['#ff0000', '#00ff00', '#0000ff'];
    render(<ThemeDistribution data={mockData} colors={colors} />);
    
    const chartConstructor = Chart as jest.Mock;
    const [, config] = chartConstructor.mock.calls[0];
    
    expect(config.data.datasets[0].backgroundColor).toEqual(colors);
  });

  it('applies custom className', () => {
    render(<ThemeDistribution data={mockData} className="custom-class" />);
    expect(screen.getByTestId('theme-distribution')).toHaveClass('custom-class');
  });

  it('forwards ref correctly', () => {
    const ref = React.createRef<HTMLCanvasElement>();
    render(<ThemeDistribution data={mockData} ref={ref} />);
    expect(ref.current).toBeInstanceOf(HTMLCanvasElement);
  });
}); 