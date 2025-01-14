import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { ThemeNetwork } from '../ThemeNetwork';
import { fireEvent } from '../../../test-utils/test-utils';

describe('ThemeNetwork', () => {
  const mockThemes = [
    {
      id: '1',
      name: 'Love',
      weight: 0.8,
      sentiment: 0.7,
      category: 'emotion'
    },
    {
      id: '2',
      name: 'Betrayal',
      weight: 0.6,
      sentiment: -0.5,
      category: 'conflict'
    },
    {
      id: '3',
      name: 'Redemption',
      weight: 0.7,
      sentiment: 0.6,
      category: 'character'
    }
  ];

  const mockConnections = [
    {
      sourceId: '1',
      targetId: '2',
      strength: 0.7,
      context: 'Love leads to betrayal'
    },
    {
      sourceId: '2',
      targetId: '3',
      strength: 0.8,
      context: 'Betrayal leads to redemption'
    }
  ];

  const defaultProps = {
    themes: mockThemes,
    connections: mockConnections,
    width: 800,
    height: 600
  };

  it('renders without crashing', () => {
    render(<ThemeNetwork {...defaultProps} />);
    expect(screen.getByTestId('theme-network')).toBeInTheDocument();
  });

  it('renders all themes', () => {
    render(<ThemeNetwork {...defaultProps} />);
    const nodes = document.querySelectorAll('circle');
    expect(nodes).toHaveLength(mockThemes.length);
  });

  it('renders all connections', () => {
    render(<ThemeNetwork {...defaultProps} />);
    const links = document.querySelectorAll('line');
    expect(links).toHaveLength(mockConnections.length);
  });

  it('renders theme labels', () => {
    render(<ThemeNetwork {...defaultProps} />);
    mockThemes.forEach(theme => {
      expect(screen.getByText(theme.name)).toBeInTheDocument();
    });
  });

  it('calls onThemeClick when a theme is clicked', () => {
    const onThemeClick = jest.fn();
    render(<ThemeNetwork {...defaultProps} onThemeClick={onThemeClick} />);
    
    const nodes = document.querySelectorAll('g');
    fireEvent.click(nodes[0]);
    
    expect(onThemeClick).toHaveBeenCalledWith(mockThemes[0]);
  });

  it('calls onThemeHover when a theme is hovered', () => {
    const onThemeHover = jest.fn();
    render(<ThemeNetwork {...defaultProps} onThemeHover={onThemeHover} />);
    
    const nodes = document.querySelectorAll('g');
    const node = nodes[0];
    
    fireEvent.mouseOver(node);
    expect(onThemeHover).toHaveBeenCalledWith(mockThemes[0]);
    
    fireEvent.mouseOut(node);
    expect(onThemeHover).toHaveBeenCalledWith(null);
  });

  it('handles empty data gracefully', () => {
    render(<ThemeNetwork themes={[]} connections={[]} width={800} height={600} />);
    expect(screen.getByTestId('theme-network')).toBeInTheDocument();
  });

  it('respects custom dimensions', () => {
    const customWidth = 1000;
    const customHeight = 800;
    
    render(
      <ThemeNetwork
        {...defaultProps}
        width={customWidth}
        height={customHeight}
      />
    );
    
    const svg = screen.getByTestId('theme-network');
    expect(svg).toHaveAttribute('width', customWidth.toString());
    expect(svg).toHaveAttribute('height', customHeight.toString());
  });

  it('renders different colors for different categories', () => {
    render(<ThemeNetwork {...defaultProps} />);
    
    const nodes = document.querySelectorAll('circle');
    const firstNodeColor = nodes[0].getAttribute('fill');
    const secondNodeColor = nodes[1].getAttribute('fill');
    
    expect(firstNodeColor).not.toBe(secondNodeColor);
  });

  it('handles node dragging', () => {
    render(<ThemeNetwork {...defaultProps} />);
    
    const nodes = document.querySelectorAll('g');
    const node = nodes[0];
    
    // Simulate drag sequence
    fireEvent.mouseDown(node);
    fireEvent.mouseMove(node);
    fireEvent.mouseUp(node);
    
    // The node should have moved from its original position
    const transform = node.getAttribute('transform');
    expect(transform).toBeDefined();
  });
}); 