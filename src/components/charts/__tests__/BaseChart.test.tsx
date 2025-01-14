import { render } from '@testing-library/react';
import { BaseChart } from '../BaseChart';

// Mock Chart.js
jest.mock('react-chartjs-2', () => ({
  Chart: ({ type, data, options }: any) => (
    <div data-testid="mock-chart">
      <div data-testid="chart-type">{type}</div>
      <div data-testid="chart-data">{JSON.stringify(data)}</div>
      <div data-testid="chart-options">{JSON.stringify(options)}</div>
    </div>
  ),
}));

describe('BaseChart', () => {
  const mockData = {
    labels: ['A', 'B', 'C'],
    datasets: [
      {
        label: 'Dataset 1',
        data: [1, 2, 3],
      },
    ],
  };

  it('renders with default props', () => {
    const { container } = render(<BaseChart type="line" data={mockData} />);

    expect(container.querySelector('.chart-container')).toBeInTheDocument();
    expect(container.querySelector('.chart-container')).toHaveStyle({
      height: '300px',
      width: '100%',
    });
  });

  it('renders with custom dimensions', () => {
    const { container } = render(
      <BaseChart type="line" data={mockData} height={400} width={500} />
    );

    expect(container.querySelector('.chart-container')).toHaveStyle({
      height: '400px',
      width: '500px',
    });
  });

  it('renders with custom className', () => {
    const { container } = render(
      <BaseChart type="line" data={mockData} className="custom-class" />
    );

    expect(container.querySelector('.chart-container')).toHaveClass(
      'custom-class'
    );
  });

  it('passes correct type to Chart component', () => {
    const { getByTestId } = render(<BaseChart type="bar" data={mockData} />);

    expect(getByTestId('chart-type')).toHaveTextContent('bar');
  });

  it('passes data to Chart component', () => {
    const { getByTestId } = render(<BaseChart type="line" data={mockData} />);

    const chartData = JSON.parse(getByTestId('chart-data').textContent || '');
    expect(chartData).toEqual(mockData);
  });

  it('merges custom options with default options', () => {
    const customOptions = {
      plugins: {
        legend: {
          position: 'bottom' as const,
        },
      },
    };

    const { getByTestId } = render(
      <BaseChart type="line" data={mockData} options={customOptions} />
    );

    const chartOptions = JSON.parse(
      getByTestId('chart-options').textContent || ''
    );
    expect(chartOptions.plugins.legend.position).toBe('bottom');
    expect(chartOptions.responsive).toBe(true);
    expect(chartOptions.maintainAspectRatio).toBe(false);
  });
});
