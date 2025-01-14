import React from 'react';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { Tooltip } from '../Tooltip';

describe('Tooltip', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('renders children', () => {
    render(
      <Tooltip content="Tooltip content">
        <button>Hover me</button>
      </Tooltip>
    );
    
    expect(screen.getByText('Hover me')).toBeInTheDocument();
  });

  it('shows tooltip on hover', () => {
    render(
      <Tooltip content="Tooltip content">
        <button>Hover me</button>
      </Tooltip>
    );
    
    fireEvent.mouseEnter(screen.getByText('Hover me'));
    act(() => {
      jest.runAllTimers();
    });
    
    expect(screen.getByText('Tooltip content')).toBeInTheDocument();
  });

  it('hides tooltip on mouse leave', () => {
    render(
      <Tooltip content="Tooltip content">
        <button>Hover me</button>
      </Tooltip>
    );
    
    const button = screen.getByText('Hover me');
    
    fireEvent.mouseEnter(button);
    act(() => {
      jest.runAllTimers();
    });
    expect(screen.getByText('Tooltip content')).toBeInTheDocument();
    
    fireEvent.mouseLeave(button);
    act(() => {
      jest.runAllTimers();
    });
    expect(screen.queryByText('Tooltip content')).not.toBeInTheDocument();
  });

  it('renders with different placements', () => {
    const { rerender } = render(
      <Tooltip content="Tooltip content" placement="top">
        <button>Hover me</button>
      </Tooltip>
    );
    
    fireEvent.mouseEnter(screen.getByText('Hover me'));
    act(() => {
      jest.runAllTimers();
    });
    expect(screen.getByText('Tooltip content')).toHaveClass('MuiTooltip-tooltipPlacementTop');

    rerender(
      <Tooltip content="Tooltip content" placement="bottom">
        <button>Hover me</button>
      </Tooltip>
    );
    expect(screen.getByText('Tooltip content')).toHaveClass('MuiTooltip-tooltipPlacementBottom');
  });

  it('renders with different variants', () => {
    const { rerender } = render(
      <Tooltip content="Tooltip content" variant="light">
        <button>Hover me</button>
      </Tooltip>
    );
    
    fireEvent.mouseEnter(screen.getByText('Hover me'));
    act(() => {
      jest.runAllTimers();
    });
    expect(screen.getByText('Tooltip content')).toHaveClass('light');

    rerender(
      <Tooltip content="Tooltip content" variant="dark">
        <button>Hover me</button>
      </Tooltip>
    );
    expect(screen.getByText('Tooltip content')).toHaveClass('dark');
  });

  it('shows arrow when specified', () => {
    render(
      <Tooltip content="Tooltip content" arrow>
        <button>Hover me</button>
      </Tooltip>
    );
    
    fireEvent.mouseEnter(screen.getByText('Hover me'));
    act(() => {
      jest.runAllTimers();
    });
    
    expect(screen.getByRole('tooltip')).toHaveClass('MuiTooltip-tooltipArrow');
  });

  it('applies custom className', () => {
    render(
      <Tooltip content="Tooltip content" className="custom-class">
        <button>Hover me</button>
      </Tooltip>
    );
    
    fireEvent.mouseEnter(screen.getByText('Hover me'));
    act(() => {
      jest.runAllTimers();
    });
    
    expect(screen.getByRole('tooltip')).toHaveClass('custom-class');
  });

  it('forwards ref correctly', () => {
    const ref = React.createRef<HTMLDivElement>();
    render(
      <Tooltip content="Tooltip content" ref={ref}>
        <button>Hover me</button>
      </Tooltip>
    );
    expect(ref.current).toBeInstanceOf(HTMLDivElement);
  });
}); 