import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { CustomWidgets } from '../CustomWidgets';

const mockWidgets = [
  {
    id: '1',
    title: 'Performance Chart',
    type: 'chart' as const,
    size: 'medium' as const,
    content: <div>Performance Chart Content</div>,
    description: 'Shows system performance metrics',
    actions: [
      {
        label: 'View Details',
        onClick: jest.fn(),
      },
    ],
    lastUpdated: '2024-02-20 10:00:00',
  },
  {
    id: '2',
    title: 'Active Users',
    type: 'metric' as const,
    size: 'small' as const,
    content: <div>Active Users Content</div>,
    isLoading: false,
  },
  {
    id: '3',
    title: 'Error Log',
    type: 'list' as const,
    size: 'large' as const,
    content: <div>Error Log Content</div>,
    error: 'Failed to load error logs',
  },
];

describe('CustomWidgets', () => {
  it('renders all widgets correctly', () => {
    render(<CustomWidgets widgets={mockWidgets} />);

    expect(screen.getByText('Performance Chart')).toBeInTheDocument();
    expect(screen.getByText('Active Users')).toBeInTheDocument();
    expect(screen.getByText('Error Log')).toBeInTheDocument();
  });

  it('displays widget content correctly', () => {
    render(<CustomWidgets widgets={mockWidgets} />);

    expect(screen.getByText('Performance Chart Content')).toBeInTheDocument();
    expect(screen.getByText('Active Users Content')).toBeInTheDocument();
    expect(screen.getByText('Error Log Content')).toBeInTheDocument();
  });

  it('shows widget descriptions when provided', () => {
    render(<CustomWidgets widgets={mockWidgets} />);

    expect(screen.getByText('Shows system performance metrics')).toBeInTheDocument();
  });

  it('displays error state correctly', () => {
    render(<CustomWidgets widgets={mockWidgets} />);

    expect(screen.getByText('Failed to load error logs')).toBeInTheDocument();
  });

  it('handles widget actions correctly', () => {
    render(<CustomWidgets widgets={mockWidgets} />);

    const viewDetailsButton = screen.getByText('View Details');
    fireEvent.click(viewDetailsButton);

    expect(mockWidgets[0].actions![0].onClick).toHaveBeenCalledTimes(1);
  });

  it('shows last updated timestamp when provided', () => {
    render(<CustomWidgets widgets={mockWidgets} />);

    expect(screen.getByText('Last updated: 2024-02-20 10:00:00')).toBeInTheDocument();
  });

  it('handles widget resize correctly', () => {
    const onWidgetResize = jest.fn();
    render(<CustomWidgets widgets={mockWidgets} onWidgetResize={onWidgetResize} />);

    const resizeButtons = screen.getAllByTitle('Resize');
    fireEvent.click(resizeButtons[0]);

    expect(onWidgetResize).toHaveBeenCalledWith('1', 'large');
  });

  it('handles widget removal correctly', () => {
    const onWidgetRemove = jest.fn();
    render(<CustomWidgets widgets={mockWidgets} onWidgetRemove={onWidgetRemove} />);

    const removeButtons = screen.getAllByTitle('Remove');
    fireEvent.click(removeButtons[0]);

    expect(onWidgetRemove).toHaveBeenCalledWith('1');
  });

  it('handles widget refresh correctly', () => {
    const onWidgetRefresh = jest.fn();
    render(<CustomWidgets widgets={mockWidgets} onWidgetRefresh={onWidgetRefresh} />);

    const refreshButtons = screen.getAllByTitle('Refresh');
    fireEvent.click(refreshButtons[0]);

    expect(onWidgetRefresh).toHaveBeenCalledWith('1');
  });

  it('expands and collapses widgets correctly', () => {
    render(<CustomWidgets widgets={mockWidgets} />);

    const expandButtons = screen.getAllByTitle('Expand');
    fireEvent.click(expandButtons[0]);

    expect(screen.getByTitle('Collapse')).toBeInTheDocument();

    const collapseButton = screen.getByTitle('Collapse');
    fireEvent.click(collapseButton);

    expect(screen.queryByTitle('Collapse')).not.toBeInTheDocument();
  });

  it('applies custom className correctly', () => {
    const customClass = 'custom-class';
    render(<CustomWidgets widgets={mockWidgets} className={customClass} />);

    const container = screen.getByTestId('custom-widgets');
    expect(container).toHaveClass(customClass);
  });

  it('renders without optional props', () => {
    const minimalWidgets = [
      {
        id: '1',
        title: 'Simple Widget',
        type: 'custom' as const,
        size: 'small' as const,
        content: <div>Simple Content</div>,
      },
    ];

    render(<CustomWidgets widgets={minimalWidgets} />);

    expect(screen.getByText('Simple Widget')).toBeInTheDocument();
    expect(screen.getByText('Simple Content')).toBeInTheDocument();
  });
}); 