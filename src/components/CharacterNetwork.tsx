import React, { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';

interface Character {
  id: string;
  name: string;
  relationships: string[];
}

interface Relationship {
  source: string;
  target: string;
  type: 'friend' | 'enemy' | 'neutral';
  strength: number;
}

interface CharacterNetworkProps {
  characters: Character[];
  relationships: Relationship[];
  onSelectCharacter?: (character: Character) => void;
}

type LayoutType = 'force' | 'circular';

export const CharacterNetwork: React.FC<CharacterNetworkProps> = ({
  characters,
  relationships,
  onSelectCharacter
}) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const [layout, setLayout] = useState<LayoutType>('force');
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [hoveredRelationship, setHoveredRelationship] = useState<Relationship | null>(null);

  useEffect(() => {
    if (!svgRef.current) return;

    const width = 800;
    const height = 600;
    const svg = d3.select(svgRef.current);

    // Clear previous content
    svg.selectAll('*').remove();

    // Create force simulation
    const simulation = d3.forceSimulation()
      .force('link', d3.forceLink().id((d: any) => d.id))
      .force('charge', d3.forceManyBody().strength(-200))
      .force('center', d3.forceCenter(width / 2, height / 2));

    // Create the graph container
    const g = svg.append('g');

    // Create links
    const links = g.selectAll('.link')
      .data(relationships)
      .enter()
      .append('line')
      .attr('class', 'link')
      .attr('data-testid', d => `relationship-${d.source}-${d.target}`)
      .style('stroke', d => {
        switch (d.type) {
          case 'friend': return '#28a745';
          case 'enemy': return '#dc3545';
          default: return '#6c757d';
        }
      })
      .style('stroke-width', d => d.strength * 3)
      .on('mouseenter', (event, d) => setHoveredRelationship(d))
      .on('mouseleave', () => setHoveredRelationship(null));

    // Create nodes
    const nodes = g.selectAll('.node')
      .data(characters)
      .enter()
      .append('g')
      .attr('class', 'node')
      .call(d3.drag()
        .on('start', dragStarted)
        .on('drag', dragged)
        .on('end', dragEnded));

    // Add circles to nodes
    nodes.append('circle')
      .attr('r', 20)
      .style('fill', '#007bff');

    // Add labels to nodes
    nodes.append('text')
      .text(d => d.name)
      .attr('dy', 30)
      .style('text-anchor', 'middle');

    // Add click handlers
    nodes.on('click', (event, d) => {
      if (onSelectCharacter) {
        onSelectCharacter(d);
      }
    });

    // Update force simulation
    simulation
      .nodes(characters as any)
      .on('tick', ticked);

    (simulation.force('link') as d3.ForceLink<any, any>)
      .links(relationships);

    // Handle layout changes
    if (layout === 'circular') {
      const radius = Math.min(width, height) / 3;
      const angleStep = (2 * Math.PI) / characters.length;
      characters.forEach((_, i) => {
        const angle = i * angleStep;
        (characters as any)[i].x = width / 2 + radius * Math.cos(angle);
        (characters as any)[i].y = height / 2 + radius * Math.sin(angle);
        (characters as any)[i].fx = (characters as any)[i].x;
        (characters as any)[i].fy = (characters as any)[i].y;
      });
    } else {
      characters.forEach(char => {
        (char as any).fx = null;
        (char as any).fy = null;
      });
    }

    // Tick function to update positions
    function ticked() {
      links
        .attr('x1', d => (d.source as any).x)
        .attr('y1', d => (d.source as any).y)
        .attr('x2', d => (d.target as any).x)
        .attr('y2', d => (d.target as any).y);

      nodes
        .attr('transform', d => `translate(${(d as any).x},${(d as any).y})`);
    }

    // Drag functions
    function dragStarted(event: any) {
      if (!event.active) simulation.alphaTarget(0.3).restart();
      event.subject.fx = event.subject.x;
      event.subject.fy = event.subject.y;
    }

    function dragged(event: any) {
      event.subject.fx = event.x;
      event.subject.fy = event.y;
    }

    function dragEnded(event: any) {
      if (!event.active) simulation.alphaTarget(0);
      if (layout === 'force') {
        event.subject.fx = null;
        event.subject.fy = null;
      }
    }

    // Set up zoom behavior
    const zoomBehavior = d3.zoom()
      .scaleExtent([0.1, 4])
      .on('zoom', (event) => {
        g.attr('transform', event.transform);
        setZoom(event.transform.k);
      });

    svg.call(zoomBehavior as any);

    // Update data attributes for testing
    svg
      .attr('data-zoom-level', zoom)
      .attr('data-pan-x', pan.x)
      .attr('data-pan-y', pan.y)
      .attr('data-layout', layout);

    return () => {
      simulation.stop();
    };
  }, [characters, relationships, layout, zoom, pan, onSelectCharacter]);

  return (
    <div className="character-network">
      <div className="controls">
        <button onClick={() => setLayout('force')}>Force Layout</button>
        <button onClick={() => setLayout('circular')}>Circular Layout</button>
      </div>
      <svg
        ref={svgRef}
        data-testid="network-canvas"
        width="800"
        height="600"
      />
      {hoveredRelationship && (
        <div className="relationship-tooltip">
          <p>Relationship: {hoveredRelationship.type}</p>
          <p>Strength: {hoveredRelationship.strength}</p>
        </div>
      )}
    </div>
  );
}; 