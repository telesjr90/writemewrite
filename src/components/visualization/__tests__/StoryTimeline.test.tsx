import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import { StoryTimeline } from '../StoryTimeline';
import { DetectedCharacter, Mention, Interaction } from '../../../types/dramatica';

describe('StoryTimeline', () => {
  const mockMentions: Mention[] = [
    {
      text: 'Character 1 appears',
      startIndex: 0,
      endIndex: 10,
      confidence: 0.9,
      context: 'Character 1 appears in the story'
    },
    {
      text: 'Character 2 enters',
      startIndex: 20,
      endIndex: 30,
      confidence: 0.8,
      context: 'Character 2 enters the scene'
    }
  ];

  const mockInteractions: Interaction[] = [
    {
      sourceId: '1',
      targetId: '2',
      context: 'They work together',
      sentiment: 0.6,
      confidence: 0.7,
      timestamp: Date.now()
    }
  ];

  const mockCharacters: DetectedCharacter[] = [
    {
      id: '1',
      name: 'Character 1',
      confidence: 0.9,
      mentions: [mockMentions[0]],
      traits: [],
      archetype: 'Protagonist'
    },
    {
      id: '2',
      name: 'Character 2',
      confidence: 0.8,
      mentions: [mockMentions[1]],
      traits: [],
      archetype: 'Mentor'
    }
  ];

  const mockEvents = [
    {
      id: '1',
      characterId: '1',
      timestamp: Date.now() - 1000,
      type: 'mention' as const,
      data: mockMentions[0]
    },
    {
      id: '2',
      characterId: '2',
      timestamp: Date.now() - 500,
      type: 'mention' as const,
      data: mockMentions[1]
    },
    {
      id: '3',
      characterId: '1',
      timestamp: Date.now(),
      type: 'interaction' as const,
      data: mockInteractions[0]
    }
  ];

  const defaultProps = {
    characters: mockCharacters,
    events: mockEvents,
    width: 800,
    height: 400
  };

  it('renders without crashing', () => {
    render(<StoryTimeline {...defaultProps} />);
    expect(screen.getByTestId('story-timeline')).toBeInTheDocument();
  });

  it('renders all characters', () => {
    render(<StoryTimeline {...defaultProps} />);
    const lanes = document.querySelectorAll('.character-lane');
    expect(lanes).toHaveLength(mockCharacters.length);
  });

  it('renders all events', () => {
    render(<StoryTimeline {...defaultProps} />);
    const events = document.querySelectorAll('.event');
    expect(events).toHaveLength(mockEvents.length);
  });

  it('calls onEventClick when an event is clicked', () => {
    const onEventClick = jest.fn();
    render(<StoryTimeline {...defaultProps} onEventClick={onEventClick} />);
    
    const events = document.querySelectorAll('.event');
    fireEvent.click(events[0] as HTMLElement);
    
    expect(onEventClick).toHaveBeenCalledWith(mockEvents[0]);
  });

  it('calls onCharacterClick when a character lane is clicked', () => {
    const onCharacterClick = jest.fn();
    render(<StoryTimeline {...defaultProps} onCharacterClick={onCharacterClick} />);
    
    const lanes = document.querySelectorAll('.character-lane');
    fireEvent.click(lanes[0] as HTMLElement);
    
    expect(onCharacterClick).toHaveBeenCalledWith(mockCharacters[0]);
  });

  it('renders axes correctly', () => {
    render(<StoryTimeline {...defaultProps} />);
    
    expect(document.querySelector('.x-axis')).toBeInTheDocument();
    expect(document.querySelector('.y-axis')).toBeInTheDocument();
  });

  it('renders character names on y-axis', () => {
    render(<StoryTimeline {...defaultProps} />);
    
    mockCharacters.forEach(character => {
      expect(screen.getByText(character.name)).toBeInTheDocument();
    });
  });

  it('handles empty data gracefully', () => {
    render(<StoryTimeline characters={[]} events={[]} width={800} height={400} />);
    expect(screen.getByTestId('story-timeline')).toBeInTheDocument();
  });

  it('respects custom dimensions', () => {
    const customWidth = 1000;
    const customHeight = 600;
    
    render(
      <StoryTimeline
        {...defaultProps}
        width={customWidth}
        height={customHeight}
      />
    );
    
    const svg = screen.getByTestId('story-timeline');
    expect(svg).toHaveAttribute('width', customWidth.toString());
    expect(svg).toHaveAttribute('height', customHeight.toString());
  });

  it('renders different markers for mentions and interactions', () => {
    render(<StoryTimeline {...defaultProps} />);
    
    const events = document.querySelectorAll('.event circle');
    expect(events[0]).toHaveAttribute('fill', '#4daf4a'); // Mention color
    expect(events[2]).toHaveAttribute('fill', '#377eb8'); // Interaction color
  });
}); 