import React from 'react';
import { render, screen } from '@testing-library/react';
import { Progress } from '../Progress';

describe('Progress', () => {
  it('renders with default props', () => {
    render(<Progress />);
    const progressBar = screen.getByRole('progressbar');
    expect(progressBar).toBeInTheDocument();
  });

  it('displays correct percentage value', () => {
    render(<Progress value={50} max={100} showValue />);
    expect(screen.getByText('50.0%')).toBeInTheDocument();
  });

  it('displays label when provided', () => {
    const label = 'Loading...';
    render(<Progress label={label} />);
    expect(screen.getByText(label)).toBeInTheDocument();
  });

  it('applies different sizes correctly', () => {
    const { rerender } = render(<Progress size="sm" />);
    expect(screen.getByRole('progressbar')).toHaveClass('h-1');

    rerender(<Progress size="lg" />);
    expect(screen.getByRole('progressbar')).toHaveClass('h-3');
  });

  it('applies different variants correctly', () => {
    const { rerender } = render(<Progress variant="primary" />);
    expect(screen.getByRole('progressbar')).toHaveClass('bg-blue-100');

    rerender(<Progress variant="success" />);
    expect(screen.getByRole('progressbar')).toHaveClass('bg-green-100');
  });

  it('applies animation classes correctly', () => {
    const { rerender } = render(<Progress animation="pulse" />);
    expect(screen.getByRole('progressbar')).toHaveClass('animate-pulse');

    rerender(<Progress animation="shimmer" />);
    expect(screen.getByRole('progressbar')).toHaveClass('before:animate-shimmer');
  });

  it('handles indeterminate state correctly', () => {
    render(<Progress indeterminate />);
    const indicator = screen.getByRole('progressbar').firstChild;
    expect(indicator).toHaveClass('animate-indeterminate');
  });

  it('clamps value between 0 and 100', () => {
    const { rerender } = render(<Progress value={150} max={100} showValue />);
    expect(screen.getByText('100.0%')).toBeInTheDocument();

    rerender(<Progress value={-50} max={100} showValue />);
    expect(screen.getByText('0.0%')).toBeInTheDocument();
  });
}); 