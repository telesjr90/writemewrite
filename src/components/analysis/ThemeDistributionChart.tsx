import * as d3 from 'd3';
import React, { useEffect, useRef } from 'react';
import { Theme } from '../../services/themeAnalysisService';
import styles from './ThemeDistributionChart.module.scss';

interface ThemeDistributionChartProps {
  themes: Theme[];
}

export const ThemeDistributionChart = ({
  themes,
}: ThemeDistributionChartProps): React.ReactElement => {
  const svgRef = useRef<SVGSVGElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!svgRef.current || !themes.length) return;

    // Clear previous chart
    d3.select(svgRef.current).selectAll('*').remove();

    // Set up dimensions
    const width = svgRef.current.clientWidth;
    const height = svgRef.current.clientHeight;
    const margin = { top: 20, right: 20, bottom: 40, left: 40 };
    const innerWidth = width - margin.left - margin.right;
    const innerHeight = height - margin.top - margin.bottom;

    // Create scales
    const x = d3
      .scaleBand()
      .domain(themes.map(d => d.name))
      .range([0, innerWidth])
      .padding(0.2);

    const y = d3
      .scaleLinear()
      .domain([0, d3.max(themes, d => d.occurrences) || 0])
      .range([innerHeight, 0]);

    const color = d3
      .scaleLinear<string>()
      .domain([0, 1])
      .range(['#64b5f6', '#1976d2']);

    // Create SVG
    const svg = d3
      .select(svgRef.current)
      .attr('width', width)
      .attr('height', height);

    // Create chart group
    const g = svg
      .append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`);

    // Add bars
    g.selectAll('rect')
      .data(themes)
      .enter()
      .append('rect')
      .attr('class', 'bar')
      .attr('x', d => x(d.name)!)
      .attr('y', d => y(d.occurrences))
      .attr('width', x.bandwidth())
      .attr('height', d => innerHeight - y(d.occurrences))
      .attr('fill', d => color(d.confidence))
      .attr('rx', 4)
      .attr('ry', 4)
      .on('mouseover', function (event, d) {
        const tooltip = d3.select(tooltipRef.current);
        tooltip
          .style('opacity', 1)
          .html(
            `
            <strong>${d.name}</strong><br/>
            Occurrences: ${d.occurrences}<br/>
            Confidence: ${(d.confidence * 100).toFixed(1)}%
          `
          )
          .style('left', `${event.pageX}px`)
          .style('top', `${event.pageY - 28}px`);
      })
      .on('mouseout', function () {
        d3.select(tooltipRef.current).style('opacity', 0);
      });

    // Add axes
    g.append('g')
      .attr('class', 'axis')
      .attr('transform', `translate(0,${innerHeight})`)
      .call(d3.axisBottom(x))
      .selectAll('text')
      .attr('transform', 'rotate(-45)')
      .attr('text-anchor', 'end')
      .attr('dx', '-.8em')
      .attr('dy', '.15em');

    g.append('g').attr('class', 'axis').call(d3.axisLeft(y));
  }, [themes]);

  return (
    <div data-testid="theme-distribution-chart" className={styles.container}>
      <svg ref={svgRef} />
      <div ref={tooltipRef} className={styles.tooltip} />
    </div>
  );
};
