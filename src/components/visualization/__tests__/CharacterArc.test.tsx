import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import { CharacterArc } from '../CharacterArc';
import { DetectedCharacter, Mention, CharacterTrait } from '../../../types/dramatica';

describe('CharacterArc', () => {
  const mockMentions: Mention[] = [
    {
      text: 'Character appears',
      startIndex: 0,
      endIndex: 10,
      confidence: 0.9,
      context: 'Character appears in the story'
    },
    {
      text: 'Character does something',
      startIndex: 50,
      endIndex: 60,
      confidence: 0.8,
      context: 'Character performs an action'
    }
  ];

  const mockTraits: CharacterTrait[] = [
    {
      name: 'brave',
      confidence: 0.8,
      sentiment: 0.7,
      source: 'dialogue'
    },
    {
      name: 'loyal',
      confidence: 0.9,
      sentiment: 0.8,
      source: 'narrative'
    }
  ];

  const mockCharacter: DetectedCharacter = {
    id: '1',
    name: 'Test Character',
    confidence: 0.9,
    mentions: mockMentions,
    traits: mockTraits,
    archetype: 'Protagonist'
  };

  const defaultProps = {
    character: mockCharacter,
    width: 800,
    height: 300
  };

  it('renders without crashing', () => {
    render(<CharacterArc {...defaultProps} />);
    expect(screen.getByTestId('character-arc')).toBeInTheDocument();
  });

  it('renders all data points', () => {
    render(<CharacterArc {...defaultProps} />);
    const points = document.querySelectorAll('.point');
    expect(points).toHaveLength(mockMentions.length + mockTraits.length);
  });

  it('renders the arc line', () => {
    render(<CharacterArc {...defaultProps} />);
    expect(document.querySelector('.arc-line')).toBeInTheDocument();
  });

  it('renders the confidence area', () => {
    render(<CharacterArc {...defaultProps} />);
    expect(document.querySelector('.confidence-area')).toBeInTheDocument();
  });

  it('calls onPointClick when a point is clicked', () => {
    const onPointClick = jest.fn();
    render(<CharacterArc {...defaultProps} onPointClick={onPointClick} />);
    
    const points = document.querySelectorAll('.point');
    fireEvent.click(points[0] as HTMLElement);
    
    expect(onPointClick).toHaveBeenCalled();
  });

  it('renders axes correctly', () => {
    render(<CharacterArc {...defaultProps} />);
    
    expect(document.querySelector('.x-axis')).toBeInTheDocument();
    expect(document.querySelector('.y-axis')).toBeInTheDocument();
  });

  it('renders grid lines', () => {
    render(<CharacterArc {...defaultProps} />);
    const gridLines = document.querySelectorAll('.grid-line');
    expect(gridLines.length).toBeGreaterThan(0);
  });

  it('handles empty data gracefully', () => {
    const emptyCharacter = {
      ...mockCharacter,
      mentions: [],
      traits: []
    };
    
    render(<CharacterArc character={emptyCharacter} width={800} height={300} />);
    expect(screen.getByTestId('character-arc')).toBeInTheDocument();
  });

  it('respects custom dimensions', () => {
    const customWidth = 1000;
    const customHeight = 400;
    
    render(
      <CharacterArc
        {...defaultProps}
        width={customWidth}
        height={customHeight}
      />
    );
    
    const svg = screen.getByTestId('character-arc');
    expect(svg).toHaveAttribute('width', customWidth.toString());
    expect(svg).toHaveAttribute('height', customHeight.toString());
  });

  it('renders different markers for mentions and traits', () => {
    render(<CharacterArc {...defaultProps} />);
    
    const points = document.querySelectorAll('.point');
    expect(points[0]).toHaveAttribute('fill', '#4daf4a'); // Mention color
    expect(points[mockMentions.length]).toHaveAttribute('fill', '#377eb8'); // Trait color
  });
}); 