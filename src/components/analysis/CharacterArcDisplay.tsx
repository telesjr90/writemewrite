import * as d3 from 'd3';
import React, { useEffect, useRef } from 'react';
import styles from './CharacterArcDisplay.module.scss';

export interface CharacterArc {
  id: string;
  name: string;
  description: string;
  arc: Array<{
    timestamp: number;
    emotionalState: number; // -1 to 1
    motivation: string;
    conflict: string;
    relationships: Array<{
      characterId: string;
      strength: number; // -1 to 1
      type: 'ally' | 'enemy' | 'neutral';
    }>;
    development: {
      physical: number; // 0 to 1
      emotional: number;
      social: number;
      intellectual: number;
    };
    goals: Array<{
      id: string;
      description: string;
      progress: number; // 0 to 1
      status: 'active' | 'completed' | 'failed' | 'abandoned';
    }>;
  }>;
  traits: Array<{
    name: string;
    value: number; // 0 to 1
    evolution: Array<{
      timestamp: number;
      value: number;
    }>;
  }>;
}

interface CharacterArcDisplayProps {
  characters: CharacterArc[];
  width?: number;
  height?: number;
  selectedCharacterId?: string;
  onCharacterClick?: (character: CharacterArc) => void;
  onTimelinePointClick?: (character: CharacterArc, timestamp: number) => void;
  showRelationships?: boolean;
  showTraits?: boolean;
}

export const CharacterArcDisplay: React.FC<CharacterArcDisplayProps> = ({
  characters,
  width = 1000,
  height = 600,
  selectedCharacterId,
  onCharacterClick,
  onTimelinePointClick,
  showRelationships = true,
  showTraits = true,
}) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!svgRef.current || !characters.length) return;

    // Clear previous visualization
    d3.select(svgRef.current).selectAll('*').remove();

    const margin = { top: 40, right: 120, bottom: 60, left: 120 };
    const innerWidth = width - margin.left - margin.right;
    const innerHeight = height - margin.top - margin.bottom;

    const svg = d3
      .select(svgRef.current)
      .attr('width', width)
      .attr('height', height);

    // Create zoom behavior
    const zoom = d3
      .zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.5, 3])
      .extent([
        [0, 0],
        [width, height],
      ])
      .on('zoom', event => {
        g.attr('transform', event.transform);
      });

    // Apply zoom to SVG
    svg.call(zoom);

    const g = svg
      .append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`);

    // Create scales
    const xScale = d3
      .scaleLinear()
      .domain([
        d3.min(characters, c => d3.min(c.arc, d => d.timestamp)) || 0,
        d3.max(characters, c => d3.max(c.arc, d => d.timestamp)) || 100,
      ])
      .range([0, innerWidth]);

    const yScale = d3.scaleLinear().domain([-1, 1]).range([innerHeight, 0]);

    // Create line generator for emotional arcs
    const line = d3
      .line<CharacterArc['arc'][0]>()
      .x(d => xScale(d.timestamp))
      .y(d => yScale(d.emotionalState))
      .curve(d3.curveMonotoneX);

    // Draw character arcs
    characters.forEach((character, index) => {
      const characterGroup = g
        .append('g')
        .attr(
          'class',
          `${styles.character} ${
            selectedCharacterId === character.id ? styles.selected : ''
          }`
        )
        .attr('data-testid', 'character-arc');

      // Draw emotional arc line
      const path = characterGroup
        .append('path')
        .datum(character.arc)
        .attr('class', styles.arcLine)
        .attr('d', line)
        .attr('fill', 'none')
        .attr('stroke', getCharacterColor(index))
        .attr('stroke-width', 3)
        .attr(
          'opacity',
          selectedCharacterId
            ? selectedCharacterId === character.id
              ? 1
              : 0.3
            : 1
        );

      // Animate the line drawing
      const pathLength = path.node()?.getTotalLength() || 0;
      path
        .attr('stroke-dasharray', pathLength)
        .attr('stroke-dashoffset', pathLength)
        .transition()
        .duration(2000)
        .attr('stroke-dashoffset', 0);

      // Draw timeline points
      character.arc.forEach(point => {
        const pointGroup = characterGroup
          .append('g')
          .attr('class', `${styles.timelinePoint} ${point.status}`)
          .attr(
            'transform',
            `translate(${xScale(point.timestamp)},${yScale(
              point.emotionalState
            )})`
          )
          .on('click', () => onTimelinePointClick?.(character, point.timestamp))
          .on('mouseover', event => {
            const tooltip = d3.select(tooltipRef.current);
            tooltip.transition().duration(200).style('opacity', 0.9);
            tooltip
              .html(
                `
                            <strong>${character.name}</strong><br/>
                            Time: ${point.timestamp}<br/>
                            Emotional State: ${point.emotionalState.toFixed(
                              2
                            )}<br/>
                            Motivation: ${point.motivation}<br/>
                            Conflict: ${point.conflict}<br/><br/>
                            Development:<br/>
                            Physical: ${(
                              point.development.physical * 100
                            ).toFixed(0)}%<br/>
                            Emotional: ${(
                              point.development.emotional * 100
                            ).toFixed(0)}%<br/>
                            Social: ${(point.development.social * 100).toFixed(
                              0
                            )}%<br/>
                            Intellectual: ${(
                              point.development.intellectual * 100
                            ).toFixed(0)}%<br/><br/>
                            Goals:<br/>
                            ${point.goals
                              .map(
                                goal => `
                                • ${goal.description} (${goal.status})<br/>
                                Progress: ${(goal.progress * 100).toFixed(0)}%
                            `
                              )
                              .join('<br/>')}
                        `
              )
              .style('left', event.pageX + 10 + 'px')
              .style('top', event.pageY - 28 + 'px');
          })
          .on('mouseout', () => {
            d3.select(tooltipRef.current)
              .transition()
              .duration(500)
              .style('opacity', 0);
          });

        // Draw point circle
        pointGroup
          .append('circle')
          .attr('r', 6)
          .attr('fill', getCharacterColor(index))
          .attr('stroke', '#fff')
          .attr('stroke-width', 2);

        // Draw development indicator if point is selected
        if (showTraits) {
          const development = point.development;
          const scale = 30;

          const developmentData = [
            { type: 'physical', value: development.physical },
            { type: 'emotional', value: development.emotional },
            { type: 'social', value: development.social },
            { type: 'intellectual', value: development.intellectual },
          ];

          const pie = d3
            .pie<(typeof developmentData)[0]>()
            .value(d => d.value)
            .sort(null);

          const arc = d3
            .arc<d3.PieArcDatum<(typeof developmentData)[0]>>()
            .innerRadius(8)
            .outerRadius(scale);

          const arcs = pie(developmentData);

          pointGroup
            .selectAll('path')
            .data(arcs)
            .join('path')
            .attr('d', arc)
            .attr('fill', d => getDevelopmentColor(d.data.type))
            .attr('opacity', 0.6)
            .attr('data-testid', 'development-indicator');
        }
      });

      // Draw character label
      characterGroup
        .append('text')
        .attr('class', styles.characterLabel)
        .attr('x', innerWidth + 10)
        .attr(
          'y',
          yScale(character.arc[character.arc.length - 1].emotionalState)
        )
        .attr('dy', '0.35em')
        .text(character.name)
        .on('click', () => onCharacterClick?.(character));

      // Draw relationships if enabled
      if (showRelationships) {
        characters.forEach((otherCharacter, otherIndex) => {
          if (character.id === otherCharacter.id) return;

          character.arc.forEach((point, pointIndex) => {
            const relationship = point.relationships.find(
              r => r.characterId === otherCharacter.id
            );
            if (!relationship || pointIndex === 0) return;

            const prevPoint = character.arc[pointIndex - 1];
            const prevRelationship = prevPoint.relationships.find(
              r => r.characterId === otherCharacter.id
            );
            if (!prevRelationship) return;

            const relationshipLine = d3
              .line()
              .x(d => xScale(d.timestamp))
              .y(d => yScale(d.emotionalState));

            g.append('path')
              .datum([prevPoint, point])
              .attr('class', styles.relationshipLine)
              .attr('d', relationshipLine)
              .attr('stroke', getRelationshipColor(relationship.type))
              .attr('stroke-width', Math.abs(relationship.strength) * 2)
              .attr(
                'stroke-dasharray',
                relationship.type === 'neutral' ? '4,4' : 'none'
              )
              .attr('opacity', 0.3);
          });
        });
      }
    });

    // Draw axes
    const xAxis = d3.axisBottom(xScale);
    const yAxis = d3.axisLeft(yScale);

    g.append('g')
      .attr('class', styles.axis)
      .attr('transform', `translate(0,${innerHeight})`)
      .call(xAxis);

    g.append('g').attr('class', styles.axis).call(yAxis);

    // Add axis labels
    g.append('text')
      .attr('class', styles.axisLabel)
      .attr('x', innerWidth / 2)
      .attr('y', innerHeight + 40)
      .attr('text-anchor', 'middle')
      .text('Story Timeline');

    g.append('text')
      .attr('class', styles.axisLabel)
      .attr('transform', 'rotate(-90)')
      .attr('x', -innerHeight / 2)
      .attr('y', -60)
      .attr('text-anchor', 'middle')
      .text('Emotional State');
  }, [
    characters,
    width,
    height,
    selectedCharacterId,
    onCharacterClick,
    onTimelinePointClick,
    showRelationships,
    showTraits,
  ]);

  const getCharacterColor = (index: number): string => {
    const colors = [
      '#4299e1',
      '#48bb78',
      '#ed8936',
      '#805ad5',
      '#e53e3e',
      '#38b2ac',
      '#d69e2e',
      '#667eea',
    ];
    return colors[index % colors.length];
  };

  const getDevelopmentColor = (type: string): string => {
    switch (type) {
      case 'physical':
        return '#4299e1';
      case 'emotional':
        return '#48bb78';
      case 'social':
        return '#ed8936';
      case 'intellectual':
        return '#805ad5';
      default:
        return '#a0aec0';
    }
  };

  const getRelationshipColor = (type: 'ally' | 'enemy' | 'neutral'): string => {
    switch (type) {
      case 'ally':
        return '#48bb78';
      case 'enemy':
        return '#e53e3e';
      case 'neutral':
        return '#a0aec0';
      default:
        return '#a0aec0';
    }
  };

  return (
    <div className={styles.container}>
      <svg ref={svgRef}></svg>
      <div
        ref={tooltipRef}
        className={styles.tooltip}
        data-testid="tooltip"
      ></div>
    </div>
  );
};
