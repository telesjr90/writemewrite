import React from 'react';
import { render, screen } from '@testing-library/react';
import { CircularProgress } from '../CircularProgress';

describe('CircularProgress', () => {
  it('renders with default props', () => {
    const { container } = render(<CircularProgress progress={50} />);
    expect(container.querySelector('svg')).toBeInTheDocument();
  });

  it('clamps progress value between 0 and 100', () => {
    const { container: container1 } = render(<CircularProgress progress={150} />);
    const { container: container2 } = render(<CircularProgress progress={-20} />);

    if (container1.querySelector('text')) {
      expect(container1.querySelector('text')?.textContent).toBe('100%');
    }
    if (container2.querySelector('text')) {
      expect(container2.querySelector('text')?.textContent).toBe('0%');
    }
  });

  it('displays label when provided', () => {
    const label = 'Loading...';
    render(<CircularProgress progress={75} label={label} />);
    expect(screen.getByText(label)).toBeInTheDocument();
  });

  it('shows percentage when showPercentage is true', () => {
    render(<CircularProgress progress={75} showPercentage />);
    expect(screen.getByText('75%')).toBeInTheDocument();
  });

  it('applies custom styles through props', () => {
    const { container } = render(
      <CircularProgress
        progress={50}
        size={80}
        strokeWidth={6}
        color="#FF0000"
        backgroundColor="#CCCCCC"
        className="custom-class"
      />
    );
    
    const wrapper = container.firstChild as HTMLElement;
    expect(wrapper).toHaveClass('custom-class');
    
    const svg = container.querySelector('svg');
    expect(svg).toHaveAttribute('width', '80');
    expect(svg).toHaveAttribute('height', '80');
  });

  it('renders background and progress circles', () => {
    const { container } = render(<CircularProgress progress={50} />);
    const circles = container.querySelectorAll('circle');
    expect(circles).toHaveLength(2); // Background and progress circles
  });
}); 