import React from 'react';
import { render, screen, act, fireEvent } from '@testing-library/react';
import { CountdownProgress } from '../CountdownProgress';

jest.useFakeTimers();

describe('CountdownProgress', () => {
  afterEach(() => {
    jest.clearAllTimers();
  });

  it('renders with default props', () => {
    const { container } = render(<CountdownProgress duration={60} />);
    expect(container.querySelector('svg')).toBeInTheDocument();
    expect(screen.getByText('1:00')).toBeInTheDocument();
  });

  it('starts countdown automatically when autoStart is true', () => {
    render(<CountdownProgress duration={60} autoStart={true} />);
    
    act(() => {
      jest.advanceTimersByTime(1000);
    });

    expect(screen.getByText('0:59')).toBeInTheDocument();
  });

  it('does not start countdown when autoStart is false', () => {
    render(<CountdownProgress duration={60} autoStart={false} />);
    
    act(() => {
      jest.advanceTimersByTime(1000);
    });

    expect(screen.getByText('1:00')).toBeInTheDocument();
  });

  it('calls onComplete callback when countdown reaches zero', () => {
    const onComplete = jest.fn();
    render(<CountdownProgress duration={2} onComplete={onComplete} />);
    
    act(() => {
      jest.advanceTimersByTime(2000);
    });

    expect(onComplete).toHaveBeenCalled();
    expect(screen.getByText('0:00')).toBeInTheDocument();
  });

  it('toggles between play and pause on click', () => {
    render(<CountdownProgress duration={60} autoStart={false} />);
    const container = screen.getByRole('presentation');

    // Start countdown
    fireEvent.click(container);
    act(() => {
      jest.advanceTimersByTime(1000);
    });
    expect(screen.getByText('0:59')).toBeInTheDocument();

    // Pause countdown
    fireEvent.click(container);
    act(() => {
      jest.advanceTimersByTime(1000);
    });
    expect(screen.getByText('0:59')).toBeInTheDocument();
  });

  it('applies custom styles through props', () => {
    const { container } = render(
      <CountdownProgress
        duration={60}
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

  it('formats time correctly', () => {
    render(<CountdownProgress duration={3665} />); // 1 hour, 1 minute, 5 seconds
    expect(screen.getByText('61:05')).toBeInTheDocument();
  });
}); 