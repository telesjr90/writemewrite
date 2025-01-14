import { fireEvent, render, screen } from '@testing-library/react';
import React from 'react';
import { MemoizedComponent } from '../MemoizedComponent';

describe('MemoizedComponent', () => {
  const mockData = [
    { id: '1', value: 10, label: 'Point A' },
    { id: '2', value: 20, label: 'Point B' },
    { id: '3', value: 15, label: 'Point C' },
  ];

  it('renders with default title', () => {
    render(<MemoizedComponent data={mockData} />);
    expect(screen.getByText('Performance Optimized View')).toBeInTheDocument();
  });

  it('renders with custom title', () => {
    render(<MemoizedComponent data={mockData} title="Custom Title" />);
    expect(screen.getByText('Custom Title')).toBeInTheDocument();
  });

  it('displays correct statistics', () => {
    render(<MemoizedComponent data={mockData} />);
    expect(screen.getByText('Total: 45')).toBeInTheDocument();
    expect(screen.getByText('Average: 15.00')).toBeInTheDocument();
    expect(screen.getByText('Max: 20')).toBeInTheDocument();
    expect(screen.getByText('Min: 10')).toBeInTheDocument();
  });

  it('displays sorted data points', () => {
    render(<MemoizedComponent data={mockData} />);
    const dataPoints = screen.getAllByRole('button');
    expect(dataPoints[0]).toHaveTextContent('Point B: 20');
    expect(dataPoints[1]).toHaveTextContent('Point C: 15');
    expect(dataPoints[2]).toHaveTextContent('Point A: 10');
  });

  it('calls onDataPointSelect when point is clicked', () => {
    const handleSelect = jest.fn();
    render(<MemoizedComponent data={mockData} onDataPointSelect={handleSelect} />);

    fireEvent.click(screen.getByText('Point A: 10'));
    expect(handleSelect).toHaveBeenCalledWith(mockData[0]);
  });

  it('highlights selected data point', () => {
    render(<MemoizedComponent data={mockData} />);

    const button = screen.getByText('Point A: 10');
    fireEvent.click(button);

    // The parent Box should have the selected background color
    expect(button.parentElement).toHaveStyle({
      backgroundColor: 'action.selected',
    });
  });

  // Test memoization behavior
  it('maintains memoized values when props not changed', () => {
    const { rerender } = render(<MemoizedComponent data={mockData} />);
    const initialStats = screen.getByText('Total: 45');

    // Rerender with same props
    rerender(<MemoizedComponent data={mockData} />);
    const statsAfterRerender = screen.getByText('Total: 45');

    // Should be the same instance
    expect(initialStats).toBe(statsAfterRerender);
  });

  it('updates memoized values when data changes', () => {
    const { rerender } = render(<MemoizedComponent data={mockData} />);

    const newData = [
      { id: '1', value: 30, label: 'Point A' },
      { id: '2', value: 40, label: 'Point B' },
    ];

    rerender(<MemoizedComponent data={newData} />);
    expect(screen.getByText('Total: 70')).toBeInTheDocument();
    expect(screen.getByText('Average: 35.00')).toBeInTheDocument();
  });
});
