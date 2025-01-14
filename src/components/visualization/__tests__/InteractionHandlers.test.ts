import { select } from 'd3';
import '@testing-library/jest-dom';
import { InteractionHandlers } from '../InteractionHandlers';
import { DetectedCharacter, AnalyzedRelationship, Mention, CharacterTrait, Interaction } from '../../../types/dramatica';

describe('InteractionHandlers', () => {
  let container: HTMLDivElement;
  let handlers: InteractionHandlers;
  let mockNodes: any;
  let mockLinks: any;

  const mockMentions: Mention[] = [
    {
      text: 'Character 1',
      startIndex: 0,
      endIndex: 10,
      confidence: 0.9,
      context: 'Character 1 appears in the story'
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
      mentions: mockMentions,
      traits: mockTraits,
      archetype: 'Protagonist'
    },
    {
      id: '2',
      name: 'Character 2',
      confidence: 0.8,
      mentions: mockMentions,
      traits: mockTraits,
      archetype: 'Mentor'
    }
  ];

  const mockRelationships: AnalyzedRelationship[] = [
    {
      sourceId: '1',
      targetId: '2',
      type: 'friend',
      strength: 0.7,
      interactions: mockInteractions,
      sentiment: 0.6
    }
  ];

  beforeEach(() => {
    container = document.createElement('div');
    document.body.appendChild(container);

    const svg = select(container)
      .append('svg')
      .attr('width', 800)
      .attr('height', 600);

    mockNodes = svg.append('g')
      .selectAll('g')
      .data(mockCharacters)
      .enter()
      .append('g');

    mockNodes.append('circle')
      .attr('r', 20)
      .attr('fill', '#4daf4a');

    mockNodes.append('text')
      .text((d: DetectedCharacter) => d.name)
      .attr('dy', 30);

    mockLinks = svg.append('g')
      .selectAll('line')
      .data(mockRelationships)
      .enter()
      .append('line')
      .attr('stroke', '#999')
      .attr('stroke-opacity', 0.6);

    handlers = new InteractionHandlers(mockNodes, mockLinks);
  });

  afterEach(() => {
    document.body.removeChild(container);
  });

  it('initializes with default state', () => {
    expect(handlers.getSelectedNode()).toBeNull();
    expect(handlers.getHoveredNode()).toBeNull();
    expect(handlers.getZoomLevel()).toBe(1);
  });

  it('handles node click', () => {
    const callback = jest.fn();
    handlers.handleNodeClick('1', callback);

    expect(handlers.getSelectedNode()).toBe('1');
    expect(callback).toHaveBeenCalledWith(mockCharacters[0]);
  });

  it('handles node hover', () => {
    const callback = jest.fn();
    handlers.handleNodeHover('1', callback);

    expect(handlers.getHoveredNode()).toBe('1');
    expect(callback).toHaveBeenCalledWith(mockCharacters[0]);

    handlers.handleNodeHover(null, callback);
    expect(handlers.getHoveredNode()).toBeNull();
    expect(callback).toHaveBeenCalledWith(null);
  });

  it('handles zoom', () => {
    handlers.handleZoom(2);
    expect(handlers.getZoomLevel()).toBe(2);

    // Check if visual elements are updated
    const circles = container.querySelectorAll('circle');
    const texts = container.querySelectorAll('text');

    circles.forEach(circle => {
      expect(circle.getAttribute('r')).toBe('28.284271247461902'); // 20 * sqrt(2)
    });

    texts.forEach(text => {
      expect(text.getAttribute('font-size')).toBe('16.970562748477143px'); // 12 * sqrt(2)
    });
  });

  it('highlights connections', () => {
    handlers.highlightConnections('1');

    const circles = container.querySelectorAll('circle');
    const lines = container.querySelectorAll('line');

    // Both nodes should be visible (opacity = 1) as they are connected
    circles.forEach(circle => {
      expect(circle.getAttribute('opacity')).toBe('1');
    });

    // The link should be highlighted
    lines.forEach(line => {
      expect(line.getAttribute('stroke-opacity')).toBe('1');
    });
  });

  it('resets highlights', () => {
    handlers.highlightConnections('1');
    handlers.resetHighlights();

    const circles = container.querySelectorAll('circle');
    const lines = container.querySelectorAll('line');

    circles.forEach(circle => {
      expect(circle.getAttribute('opacity')).toBe('1');
    });

    lines.forEach(line => {
      expect(line.getAttribute('stroke-opacity')).toBe('0.6');
    });
  });

  it('updates node colors based on state', () => {
    handlers.handleNodeClick('1');
    handlers.handleNodeHover('2');

    const circles = container.querySelectorAll('circle');
    
    expect(circles[0].getAttribute('fill')).toBe('#e41a1c'); // Selected node
    expect(circles[1].getAttribute('fill')).toBe('#377eb8'); // Hovered node
  });

  it('handles multiple state changes', () => {
    handlers.handleNodeClick('1');
    handlers.handleZoom(1.5);
    handlers.handleNodeHover('2');

    expect(handlers.getSelectedNode()).toBe('1');
    expect(handlers.getHoveredNode()).toBe('2');
    expect(handlers.getZoomLevel()).toBe(1.5);

    const circles = container.querySelectorAll('circle');
    expect(circles[0].getAttribute('fill')).toBe('#e41a1c');
    expect(circles[1].getAttribute('fill')).toBe('#377eb8');
  });
}); 