import React from 'react';
import { render, screen } from '@testing-library/react';
import { LinearProgress } from '../LinearProgress';

describe('LinearProgress', () => {
  it('renders with default props', () => {
    render(<LinearProgress progress={50} />);
    const progressbar = screen.getByRole('progressbar');
    expect(progressbar).toBeInTheDocument();
    expect(progressbar).toHaveAttribute('aria-valuenow', '50');
  });

  it('clamps progress value between 0 and 100', () => {
    render(<LinearProgress progress={150} />);
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '100');

    render(<LinearProgress progress={-20} />);
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '0');
  });

  it('displays label when provided', () => {
    const label = 'Loading...';
    render(<LinearProgress progress={75} label={label} />);
    expect(screen.getByText(label)).toBeInTheDocument();
  });

  it('shows percentage when showPercentage is true', () => {
    render(<LinearProgress progress={75} showPercentage />);
    expect(screen.getByText('75%')).toBeInTheDocument();
  });

  it('applies custom styles through props', () => {
    const { container } = render(
      <LinearProgress
        progress={50}
        height={8}
        color="#FF0000"
        backgroundColor="#CCCCCC"
        className="custom-class"
      />
    );
    
    const progressbar = container.firstChild as HTMLElement;
    expect(progressbar).toHaveClass('custom-class');
  });
}); 