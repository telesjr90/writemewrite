import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { CharacterNetwork } from '../CharacterNetwork';
import { CharacterArc } from '../CharacterArc';
import { ThemeNetwork } from '../ThemeNetwork';
import { StoryTimeline } from '../StoryTimeline';
import { DetectedCharacter, AnalyzedRelationship, Theme, ThemeConnection, RelationshipType } from '../../../types/dramatica';
import { fireEvent } from '../../../test-utils/test-utils';

describe('Visualization Components Integration', () => {
  // Mock data
  const mockCharacters: DetectedCharacter[] = [
    {
      id: '1',
      name: 'Protagonist',
      confidence: 0.9,
      mentions: [
        {
          text: 'First appearance',
          startIndex: 0,
          endIndex: 10,
          confidence: 0.9,
          context: 'Story begins'
        }
      ],
      traits: [
        {
          name: 'brave',
          confidence: 0.8,
          sentiment: 0.7,
          source: 'dialogue'
        }
      ],
      archetype: 'Protagonist'
    },
    {
      id: '2',
      name: 'Antagonist',
      confidence: 0.85,
      mentions: [
        {
          text: 'Villain appears',
          startIndex: 20,
          endIndex: 30,
          confidence: 0.85,
          context: 'Conflict begins'
        }
      ],
      traits: [
        {
          name: 'cunning',
          confidence: 0.75,
          sentiment: -0.3,
          source: 'narrative'
        }
      ],
      archetype: 'Antagonist'
    }
  ];

  const mockRelationships: AnalyzedRelationship[] = [
    {
      sourceId: '1',
      targetId: '2',
      type: 'conflict' as RelationshipType,
      strength: 0.8,
      interactions: [
        {
          sourceId: '1',
          targetId: '2',
          context: 'They fight',
          sentiment: -0.5,
          confidence: 0.7,
          timestamp: Date.now()
        }
      ],
      sentiment: -0.5
    }
  ];

  const mockThemes: Theme[] = [
    {
      id: '1',
      name: 'Redemption',
      weight: 0.8,
      sentiment: 0.6,
      category: 'character'
    },
    {
      id: '2',
      name: 'Justice',
      weight: 0.7,
      sentiment: 0.5,
      category: 'society'
    }
  ];

  const mockThemeConnections: ThemeConnection[] = [
    {
      sourceId: '1',
      targetId: '2',
      strength: 0.6,
      context: 'Redemption through justice'
    }
  ];

  const mockEvents = mockCharacters[0].mentions.map((mention, index) => ({
    id: `e${index}`,
    characterId: '1',
    timestamp: Date.now() + index * 1000,
    type: 'mention' as const,
    data: mention
  }));

  it('integrates CharacterNetwork with CharacterArc', () => {
    const onCharacterClick = jest.fn();
    
    render(
      <div>
        <CharacterNetwork
          characters={mockCharacters}
          relationships={mockRelationships}
          onNodeClick={onCharacterClick}
        />
        <CharacterArc
          character={mockCharacters[0]}
          width={800}
          height={300}
        />
      </div>
    );

    // Click a character in the network
    const nodes = document.querySelectorAll('circle');
    fireEvent.click(nodes[0] as unknown as HTMLElement);

    expect(onCharacterClick).toHaveBeenCalledWith(mockCharacters[0]);
  });

  it('integrates StoryTimeline with ThemeNetwork', () => {
    const onEventClick = jest.fn();
    const onThemeClick = jest.fn();
    
    render(
      <div>
        <StoryTimeline
          characters={mockCharacters}
          events={mockEvents}
          onEventClick={onEventClick}
        />
        <ThemeNetwork
          themes={mockThemes}
          connections={mockThemeConnections}
          onThemeClick={onThemeClick}
        />
      </div>
    );

    // Click an event in the timeline
    const events = document.querySelectorAll('.event');
    fireEvent.click(events[0] as HTMLElement);

    expect(onEventClick).toHaveBeenCalledWith(mockEvents[0]);

    // Click a theme in the network
    const themeNodes = document.querySelectorAll('g');
    fireEvent.click(themeNodes[mockCharacters.length] as unknown as HTMLElement);

    expect(onThemeClick).toHaveBeenCalledWith(mockThemes[0]);
  });

  it('handles synchronized highlighting between components', () => {
    const { container } = render(
      <div>
        <CharacterNetwork
          characters={mockCharacters}
          relationships={mockRelationships}
        />
        <ThemeNetwork
          themes={mockThemes}
          connections={mockThemeConnections}
        />
      </div>
    );

    // Hover over a character
    const characterNodes = container.querySelectorAll('circle');
    fireEvent.mouseOver(characterNodes[0]);

    // Check if related elements are highlighted
    const highlightedElements = container.querySelectorAll('[opacity="1"]');
    expect(highlightedElements.length).toBeGreaterThan(0);

    // Mouse out should reset highlights
    fireEvent.mouseOut(characterNodes[0]);
    const resetElements = container.querySelectorAll('[opacity="0.6"]');
    expect(resetElements.length).toBeGreaterThan(0);
  });

  it('maintains consistent state across components', () => {
    const { container } = render(
      <div>
        <CharacterNetwork
          characters={mockCharacters}
          relationships={mockRelationships}
        />
        <CharacterArc
          character={mockCharacters[0]}
        />
        <StoryTimeline
          characters={mockCharacters}
          events={mockEvents}
        />
      </div>
    );

    // Verify character data consistency
    const characterNames = Array.from(container.querySelectorAll('text'))
      .map(el => el.textContent)
      .filter(name => name === mockCharacters[0].name);

    // Character name should appear in all components
    expect(characterNames.length).toBeGreaterThanOrEqual(2);
  });

  it('handles window resize events', () => {
    const { container } = render(
      <div>
        <CharacterNetwork
          characters={mockCharacters}
          relationships={mockRelationships}
        />
        <ThemeNetwork
          themes={mockThemes}
          connections={mockThemeConnections}
        />
      </div>
    );

    // Simulate window resize
    fireEvent.resize(window);

    // Components should maintain their structure
    expect(container.querySelector('svg')).toBeInTheDocument();
    expect(container.querySelectorAll('circle').length).toBeGreaterThan(0);
  });
}); 