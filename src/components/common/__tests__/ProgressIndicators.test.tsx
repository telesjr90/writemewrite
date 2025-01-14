import React from 'react';
import { render, screen } from '@testing-library/react';
import { ProgressIndicators } from '../ProgressIndicators';

const mockGroups = [
  {
    title: 'Performance Metrics',
    description: 'Key performance indicators for the application',
    metrics: [
      {
        label: 'Response Time',
        value: 150,
        target: 200,
        unit: 'ms',
        trend: 'down' as const,
        description: 'Average server response time',
      },
      {
        label: 'Error Rate',
        value: 0.5,
        target: 1,
        unit: '%',
        trend: 'up' as const,
        color: 'bg-red-500',
      },
      {
        label: 'Uptime',
        value: 99.9,
        target: 99.99,
        unit: '%',
        trend: 'neutral' as const,
      },
    ],
  },
  {
    title: 'User Engagement',
    metrics: [
      {
        label: 'Active Users',
        value: 15000,
        target: 20000,
        trend: 'up' as const,
      },
      {
        label: 'Session Duration',
        value: 5.5,
        unit: 'min',
        trend: 'up' as const,
      },
      {
        label: 'Conversion Rate',
        value: 3.2,
        target: 5,
        unit: '%',
        trend: 'neutral' as const,
      },
    ],
  },
];

describe('ProgressIndicators', () => {
  it('renders all groups and metrics correctly', () => {
    render(<ProgressIndicators groups={mockGroups} />);

    // Check group titles
    expect(screen.getByText('Performance Metrics')).toBeInTheDocument();
    expect(screen.getByText('User Engagement')).toBeInTheDocument();

    // Check group description
    expect(screen.getByText('Key performance indicators for the application')).toBeInTheDocument();

    // Check metric labels
    expect(screen.getByText('Response Time')).toBeInTheDocument();
    expect(screen.getByText('Error Rate')).toBeInTheDocument();
    expect(screen.getByText('Uptime')).toBeInTheDocument();
    expect(screen.getByText('Active Users')).toBeInTheDocument();
    expect(screen.getByText('Session Duration')).toBeInTheDocument();
    expect(screen.getByText('Conversion Rate')).toBeInTheDocument();
  });

  it('displays metric values and units correctly', () => {
    render(<ProgressIndicators groups={mockGroups} />);

    expect(screen.getByText('150')).toBeInTheDocument();
    expect(screen.getByText('ms')).toBeInTheDocument();
    expect(screen.getByText('0.5')).toBeInTheDocument();
    expect(screen.getByText('99.9')).toBeInTheDocument();
    expect(screen.getByText('15000')).toBeInTheDocument();
    expect(screen.getByText('5.5')).toBeInTheDocument();
    expect(screen.getByText('min')).toBeInTheDocument();
  });

  it('shows progress percentages for metrics with targets', () => {
    render(<ProgressIndicators groups={mockGroups} />);

    expect(screen.getByText('75%')).toBeInTheDocument(); // Response Time: 150/200
    expect(screen.getByText('50%')).toBeInTheDocument(); // Error Rate: 0.5/1
    expect(screen.getByText('100%')).toBeInTheDocument(); // Uptime: 99.9/99.99
    expect(screen.getByText('75%')).toBeInTheDocument(); // Active Users: 15000/20000
    expect(screen.getByText('64%')).toBeInTheDocument(); // Conversion Rate: 3.2/5
  });

  it('displays trend indicators correctly', () => {
    render(<ProgressIndicators groups={mockGroups} />);

    const upTrends = screen.getAllByText('↑');
    const downTrends = screen.getAllByText('↓');
    const neutralTrends = screen.getAllByText('→');

    expect(upTrends).toHaveLength(3); // Error Rate, Active Users, Session Duration
    expect(downTrends).toHaveLength(1); // Response Time
    expect(neutralTrends).toHaveLength(2); // Uptime, Conversion Rate
  });

  it('applies custom className correctly', () => {
    const customClass = 'custom-class';
    render(<ProgressIndicators groups={mockGroups} className={customClass} />);

    const container = screen.getByTestId('progress-indicators');
    expect(container).toHaveClass(customClass);
  });

  it('displays metric descriptions when provided', () => {
    render(<ProgressIndicators groups={mockGroups} />);

    expect(screen.getByText('Average server response time')).toBeInTheDocument();
  });

  it('renders without optional props', () => {
    const minimalGroups = [
      {
        title: 'Basic Metrics',
        metrics: [
          {
            label: 'Simple Metric',
            value: 100,
          },
        ],
      },
    ];

    render(<ProgressIndicators groups={minimalGroups} />);

    expect(screen.getByText('Basic Metrics')).toBeInTheDocument();
    expect(screen.getByText('Simple Metric')).toBeInTheDocument();
    expect(screen.getByText('100')).toBeInTheDocument();
  });
}); 