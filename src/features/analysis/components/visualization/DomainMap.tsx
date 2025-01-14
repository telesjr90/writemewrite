import * as d3 from 'd3';
import { useEffect, useRef } from 'react';
import { DomainNode } from '../../types/domain';

interface DomainMapProps {
  domains: DomainNode[];
  selectedDomainId: string | null;
  onDomainSelect: (domainId: string) => void;
}

export const DomainMap = ({
  domains,
  selectedDomainId,
  onDomainSelect,
}: DomainMapProps): JSX.Element => {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!svgRef.current || domains.length === 0) return;

    const width = 800;
    const height = 600;
    const svg = d3.select(svgRef.current);

    // Clear previous content
    svg.selectAll('*').remove();

    // Create force simulation
    const simulation = d3
      .forceSimulation(domains as any)
      .force('charge', d3.forceManyBody().strength(-300))
      .force('center', d3.forceCenter(width / 2, height / 2))
      .force('collision', d3.forceCollide().radius(50));

    // Create links
    const links = svg
      .append('g')
      .selectAll('line')
      .data(
        domains.flatMap(domain =>
          domain.relationships.map(rel => ({
            source: domain,
            target: domains.find(d => d.id === rel.targetId),
            strength: rel.strength,
          }))
        )
      )
      .join('line')
      .attr('stroke', '#999')
      .attr('stroke-opacity', 0.6)
      .attr('stroke-width', d => d.strength * 2);

    // Create nodes
    const nodes = svg
      .append('g')
      .selectAll('g')
      .data(domains)
      .join('g')
      .attr('class', 'domain-node')
      .attr('cursor', 'pointer')
      .on('click', (event, d) => onDomainSelect(d.id));

    // Add circles to nodes
    nodes
      .append('circle')
      .attr('r', 30)
      .attr('fill', d => (d.id === selectedDomainId ? '#ff7f0e' : '#1f77b4'))
      .attr('stroke', '#fff')
      .attr('stroke-width', 2);

    // Add labels to nodes
    nodes
      .append('text')
      .text(d => d.name)
      .attr('text-anchor', 'middle')
      .attr('dy', '.35em')
      .attr('fill', '#fff')
      .attr('font-size', '12px');

    // Update positions on simulation tick
    simulation.on('tick', () => {
      links
        .attr('x1', d => (d.source as any).x)
        .attr('y1', d => (d.source as any).y)
        .attr('x2', d => (d.target as any).x)
        .attr('y2', d => (d.target as any).y);

      nodes.attr(
        'transform',
        d => `translate(${(d as any).x},${(d as any).y})`
      );
    });

    return () => {
      simulation.stop();
    };
  }, [domains, selectedDomainId, onDomainSelect]);

  return (
    <div className="domain-map">
      <svg ref={svgRef} width="800" height="600" />
    </div>
  );
};
