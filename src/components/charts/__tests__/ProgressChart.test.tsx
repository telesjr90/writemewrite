import { render } from '@testing-library/react';
import { ProgressChart } from '../ProgressChart';

// Mock BaseChart component
jest.mock('../BaseChart', () => ({
  BaseChart: ({ type, data, options, height, className }: any) => (
    <div data-testid="mock-base-chart">
      <div data-testid="chart-type">{type}</div>
      <div data-testid="chart-data">{JSON.stringify(data)}</div>
      <div data-testid="chart-options">{JSON.stringify(options)}</div>
      <div data-testid="chart-height">{height}</div>
      <div data-testid="chart-class">{className}</div>
    </div>
  ),
}));

describe('ProgressChart', () => {
  const mockData = {
    dates: ['2024-01-01', '2024-01-02', '2024-01-03'],
    wordCounts: [1000, 2000, 3000],
    goals: [1500, 1500, 1500],
  };

  it('renders with required props', () => {
    const { getByTestId } = render(<ProgressChart data={mockData} />);
    expect(getByTestId('mock-base-chart')).toBeInTheDocument();
  });

  it('passes correct type to BaseChart', () => {
    const { getByTestId } = render(<ProgressChart data={mockData} />);
    expect(getByTestId('chart-type')).toHaveTextContent('line');
  });

  it('formats data correctly for Chart.js', () => {
    const { getByTestId } = render(<ProgressChart data={mockData} />);
    const chartData = JSON.parse(getByTestId('chart-data').textContent || '');

    expect(chartData.labels).toEqual(mockData.dates);
    expect(chartData.datasets).toHaveLength(2);
    expect(chartData.datasets[0].label).toBe('Word Count');
    expect(chartData.datasets[0].data).toEqual(mockData.wordCounts);
    expect(chartData.datasets[1].label).toBe('Goal');
    expect(chartData.datasets[1].data).toEqual(mockData.goals);
  });

  it('configures chart options correctly', () => {
    const { getByTestId } = render(<ProgressChart data={mockData} />);
    const options = JSON.parse(getByTestId('chart-options').textContent || '');

    expect(options.plugins.title.text).toBe('Writing Progress');
    expect(options.scales.y.title.text).toBe('Word Count');
    expect(options.scales.x.title.text).toBe('Date');
  });

  it('passes custom height to BaseChart', () => {
    const { getByTestId } = render(
      <ProgressChart data={mockData} height={400} />
    );
    expect(getByTestId('chart-height')).toHaveTextContent('400');
  });

  it('passes custom className to BaseChart', () => {
    const { getByTestId } = render(
      <ProgressChart data={mockData} className="custom-class" />
    );
    expect(getByTestId('chart-class')).toHaveTextContent('custom-class');
  });

  it('formats tooltip labels correctly', () => {
    const { getByTestId } = render(<ProgressChart data={mockData} />);
    const options = JSON.parse(getByTestId('chart-options').textContent || '');

    const mockContext = {
      dataset: { label: 'Word Count' },
      parsed: { y: 1000 },
    };

    const tooltipLabel = options.plugins.tooltip.callbacks.label(mockContext);
    expect(tooltipLabel).toBe('Word Count: 1,000 words');
  });
});
