import * as d3 from 'd3';
import React, { useEffect, useRef } from 'react';
import { Character } from '../../services/characterAnalysisService';
import styles from './CharacterGraph.module.scss';

interface CharacterGraphProps {
  characters: Character[];
}

interface Node extends d3.SimulationNodeDatum {
  id: string;
  name: string;
  mentions: number;
}

interface Link {
  source: Node;
  target: Node;
  type: string;
  strength: number;
}

export const CharacterGraph = ({
  characters,
}: CharacterGraphProps): React.ReactElement => {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!svgRef.current || !characters.length) return;

    // Clear previous graph
    d3.select(svgRef.current).selectAll('*').remove();

    // Prepare data
    const nodes: Node[] = characters.map(char => ({
      id: char.name,
      name: char.name,
      mentions: char.mentions,
    }));

    const nodeMap = new Map(nodes.map(node => [node.id, node]));

    const links: Link[] = characters.flatMap(char =>
      char.relationships.map(rel => ({
        source: nodeMap.get(char.name)!,
        target: nodeMap.get(rel.character)!,
        type: rel.type,
        strength: rel.strength,
      }))
    );

    // Set up SVG
    const width = svgRef.current.clientWidth;
    const height = svgRef.current.clientHeight;
    const svg = d3.select(svgRef.current);

    // Create force simulation
    const simulation = d3
      .forceSimulation<Node>(nodes)
      .force(
        'link',
        d3
          .forceLink<Node, Link>(links)
          .id(d => d.id)
          .distance(d => 150 * (1 - d.strength))
      )
      .force('charge', d3.forceManyBody().strength(-200))
      .force('center', d3.forceCenter(width / 2, height / 2))
      .force('collision', d3.forceCollide().radius(50));

    // Create arrow marker
    svg
      .append('defs')
      .selectAll('marker')
      .data(['arrow'])
      .enter()
      .append('marker')
      .attr('id', d => d)
      .attr('viewBox', '0 -5 10 10')
      .attr('refX', 25)
      .attr('refY', 0)
      .attr('markerWidth', 6)
      .attr('markerHeight', 6)
      .attr('orient', 'auto')
      .append('path')
      .attr('d', 'M0,-5L10,0L0,5')
      .attr('class', 'arrow');

    // Draw links
    const link = svg
      .append('g')
      .selectAll('line')
      .data(links)
      .enter()
      .append('line')
      .attr('class', d => `character-link ${d.type}`)
      .attr('stroke-opacity', d => d.strength)
      .attr('stroke-width', d => d.strength * 3)
      .attr('marker-end', 'url(#arrow)');

    // Draw nodes
    const node = svg
      .append('g')
      .selectAll('g')
      .data(nodes)
      .enter()
      .append('g')
      .attr('class', 'character-node')
      .call(
        d3
          .drag<SVGGElement, Node>()
          .on('start', dragstarted)
          .on('drag', dragged)
          .on('end', dragended)
      );

    // Add circles to nodes
    node
      .append('circle')
      .attr('r', d => Math.sqrt(d.mentions) * 5)
      .attr('fill', 'var(--text-color-secondary)')
      .attr('stroke', 'var(--border-color)')
      .attr('stroke-width', 2);

    // Add labels to nodes
    node
      .append('text')
      .text(d => d.name)
      .attr('x', 0)
      .attr('y', d => -Math.sqrt(d.mentions) * 5 - 5)
      .attr('text-anchor', 'middle');

    // Add relationship labels
    const labels = svg
      .append('g')
      .selectAll<SVGTextElement, Link>('text')
      .data(links)
      .enter()
      .append('text')
      .attr('class', 'relationship-label')
      .text(d => d.type)
      .attr('text-anchor', 'middle');

    // Update positions on simulation tick
    simulation.on('tick', () => {
      link
        .attr('x1', d => d.source.x!)
        .attr('y1', d => d.source.y!)
        .attr('x2', d => d.target.x!)
        .attr('y2', d => d.target.y!);

      node.attr('transform', d => `translate(${d.x},${d.y})`);

      labels
        .attr('x', d => (d.source.x! + d.target.x!) / 2)
        .attr('y', d => (d.source.y! + d.target.y!) / 2);
    });

    // Drag functions
    function dragstarted(
      event: d3.D3DragEvent<SVGGElement, Node, Node>,
      d: Node
    ) {
      if (!event.active) simulation.alphaTarget(0.3).restart();
      d.fx = d.x;
      d.fy = d.y;
    }

    function dragged(event: d3.D3DragEvent<SVGGElement, Node, Node>, d: Node) {
      d.fx = event.x;
      d.fy = event.y;
    }

    function dragended(
      event: d3.D3DragEvent<SVGGElement, Node, Node>,
      d: Node
    ) {
      if (!event.active) simulation.alphaTarget(0);
      d.fx = null;
      d.fy = null;
    }

    // Cleanup
    return () => {
      simulation.stop();
    };
  }, [characters]);

  return (
    <div data-testid="character-graph" className={styles.container}>
      <svg ref={svgRef} />
    </div>
  );
};
