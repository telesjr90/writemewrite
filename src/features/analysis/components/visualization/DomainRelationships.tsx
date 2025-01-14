import * as d3 from 'd3';
import { useEffect, useRef } from 'react';
import { DomainNode } from '../../types/domain';

interface DomainRelationshipsProps {
  domains: DomainNode[];
  selectedDomainId: string | null;
}

export const DomainRelationships = ({
  domains,
  selectedDomainId,
}: DomainRelationshipsProps): JSX.Element => {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!svgRef.current || domains.length === 0) return;

    const width = 600;
    const height = 400;
    const margin = { top: 20, right: 20, bottom: 30, left: 40 };
    const innerWidth = width - margin.left - margin.right;
    const innerHeight = height - margin.top - margin.bottom;

    const svg = d3.select(svgRef.current);

    // Clear previous content
    svg.selectAll('*').remove();

    // Create scales
    const domainScale = d3
      .scaleBand()
      .domain(domains.map(d => d.name))
      .range([0, innerWidth])
      .padding(0.1);

    const strengthScale = d3
      .scaleLinear()
      .domain([0, 1])
      .range([innerHeight, 0]);

    // Create chart group
    const g = svg
      .append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`);

    // Add X axis
    g.append('g')
      .attr('transform', `translate(0,${innerHeight})`)
      .call(d3.axisBottom(domainScale))
      .selectAll('text')
      .attr('transform', 'rotate(-45)')
      .style('text-anchor', 'end');

    // Add Y axis
    g.append('g').call(d3.axisLeft(strengthScale));

    // Add relationships
    domains.forEach(domain => {
      domain.relationships.forEach(rel => {
        const targetDomain = domains.find(d => d.id === rel.targetId);
        if (targetDomain) {
          g.append('line')
            .attr('x1', domainScale(domain.name)! + domainScale.bandwidth() / 2)
            .attr('y1', strengthScale(rel.strength))
            .attr(
              'x2',
              domainScale(targetDomain.name)! + domainScale.bandwidth() / 2
            )
            .attr('y2', strengthScale(rel.strength))
            .attr(
              'stroke',
              domain.id === selectedDomainId ? '#ff7f0e' : '#1f77b4'
            )
            .attr('stroke-width', 2)
            .attr('stroke-opacity', 0.6);

          g.append('circle')
            .attr('cx', domainScale(domain.name)! + domainScale.bandwidth() / 2)
            .attr('cy', strengthScale(rel.strength))
            .attr('r', 4)
            .attr(
              'fill',
              domain.id === selectedDomainId ? '#ff7f0e' : '#1f77b4'
            );

          g.append('circle')
            .attr(
              'cx',
              domainScale(targetDomain.name)! + domainScale.bandwidth() / 2
            )
            .attr('cy', strengthScale(rel.strength))
            .attr('r', 4)
            .attr(
              'fill',
              targetDomain.id === selectedDomainId ? '#ff7f0e' : '#1f77b4'
            );
        }
      });
    });
  }, [domains, selectedDomainId]);

  return (
    <div className="domain-relationships">
      <svg ref={svgRef} width="600" height="400" />
    </div>
  );
};
