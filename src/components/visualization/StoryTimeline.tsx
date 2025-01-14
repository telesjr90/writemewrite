import React, { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';
import { DetectedCharacter, Mention, Interaction } from '../../types/dramatica';

interface TimelineEvent {
  id: string;
  characterId: string;
  timestamp: number;
  type: 'mention' | 'interaction';
  data: Mention | Interaction;
}

interface StoryTimelineProps {
  characters: DetectedCharacter[];
  events: TimelineEvent[];
  width?: number;
  height?: number;
  onEventClick?: (event: TimelineEvent) => void;
  onCharacterClick?: (character: DetectedCharacter) => void;
}

export const StoryTimeline: React.FC<StoryTimelineProps> = ({
  characters,
  events,
  width = 800,
  height = 400,
  onEventClick,
  onCharacterClick
}) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const [selectedEvent, setSelectedEvent] = useState<string | null>(null);

  useEffect(() => {
    if (!svgRef.current || !events.length) return;

    // Clear previous visualization
    d3.select(svgRef.current).selectAll('*').remove();

    // Set up margins
    const margin = { top: 20, right: 20, bottom: 30, left: 100 };
    const innerWidth = width - margin.left - margin.right;
    const innerHeight = height - margin.top - margin.bottom;

    // Create scales
    const timeExtent = d3.extent(events, d => d.timestamp) as [number, number];
    const xScale = d3.scaleTime()
      .domain(timeExtent)
      .range([0, innerWidth]);

    const yScale = d3.scaleBand()
      .domain(characters.map(c => c.id))
      .range([0, innerHeight])
      .padding(0.1);

    // Create SVG container
    const svg = d3.select(svgRef.current)
      .attr('width', width)
      .attr('height', height);

    // Create main group
    const g = svg.append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`);

    // Add axes
    const xAxis = d3.axisBottom(xScale);
    const yAxis = d3.axisLeft(yScale)
      .tickFormat(d => characters.find(c => c.id === d)?.name || '');

    g.append('g')
      .attr('class', 'x-axis')
      .attr('transform', `translate(0,${innerHeight})`)
      .call(xAxis);

    g.append('g')
      .attr('class', 'y-axis')
      .call(yAxis);

    // Add events
    const eventGroups = g.selectAll<SVGGElement, TimelineEvent>('.event')
      .data(events)
      .enter()
      .append('g')
      .attr('class', 'event')
      .attr('transform', d => `translate(${xScale(d.timestamp)},${yScale(d.characterId)})`)
      .on('click', (event, d) => {
        setSelectedEvent(d.id);
        onEventClick?.(d);
      });

    // Add event markers
    eventGroups.append('circle')
      .attr('r', 5)
      .attr('cy', yScale.bandwidth() / 2)
      .attr('fill', d => d.type === 'mention' ? '#4daf4a' : '#377eb8')
      .attr('stroke', '#fff')
      .attr('stroke-width', 2)
      .attr('opacity', d => d.id === selectedEvent ? 1 : 0.7);

    // Add event tooltips
    eventGroups.append('title')
      .text(d => {
        const date = new Date(d.timestamp).toLocaleDateString();
        const character = characters.find(c => c.id === d.characterId)?.name;
        return `${character} - ${date}\n${d.type === 'mention' ? 
          (d.data as Mention).text : 
          (d.data as Interaction).context}`;
      });

    // Add character lanes
    g.selectAll('.character-lane')
      .data(characters)
      .enter()
      .append('rect')
      .attr('class', 'character-lane')
      .attr('x', 0)
      .attr('y', d => yScale(d.id)!)
      .attr('width', innerWidth)
      .attr('height', yScale.bandwidth())
      .attr('fill', '#f0f0f0')
      .attr('opacity', 0.3)
      .style('cursor', 'pointer')
      .on('click', (event, d) => {
        onCharacterClick?.(d);
      });

    // Add character connections
    const interactions = events.filter(e => e.type === 'interaction') as TimelineEvent[];
    interactions.forEach(interaction => {
      const data = interaction.data as Interaction;
      const sourceY = yScale(data.sourceId)! + yScale.bandwidth() / 2;
      const targetY = yScale(data.targetId)! + yScale.bandwidth() / 2;
      const x = xScale(interaction.timestamp);

      g.append('path')
        .attr('d', `M ${x} ${sourceY} C ${x + 50} ${sourceY}, ${x + 50} ${targetY}, ${x} ${targetY}`)
        .attr('stroke', '#999')
        .attr('stroke-width', Math.sqrt(data.confidence) * 2)
        .attr('fill', 'none')
        .attr('opacity', 0.4);
    });

    // Cleanup
    return () => {
      d3.select(svgRef.current).selectAll('*').remove();
    };
  }, [characters, events, width, height, selectedEvent, onEventClick, onCharacterClick]);

  return (
    <svg
      ref={svgRef}
      style={{
        maxWidth: '100%',
        height: 'auto',
        border: '1px solid #ddd',
        borderRadius: '4px'
      }}
      data-testid="story-timeline"
    />
  );
}; 