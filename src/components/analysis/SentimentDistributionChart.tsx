import React, { useEffect, useRef } from 'react';
import { SentimentDistribution } from '../../services/themeAnalysisService';
import * as d3 from 'd3';
import './SentimentDistributionChart.css';

interface SentimentDistributionChartProps {
  distribution: SentimentDistribution;
}

interface PieData {
  label: string;
  value: number;
  color: string;
}

export const SentimentDistributionChart = ({ distribution }: SentimentDistributionChartProps): React.ReactElement => {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!svgRef.current) return;

    // Clear previous chart
    d3.select(svgRef.current).selectAll('*').remove();

    // Prepare data
    const data: PieData[] = [
      { label: 'Positive', value: distribution.positive, color: '#4caf50' },
      { label: 'Neutral', value: distribution.neutral, color: '#9e9e9e' },
      { label: 'Negative', value: distribution.negative, color: '#f44336' }
    ];

    // Set up dimensions
    const width = svgRef.current.clientWidth;
    const height = svgRef.current.clientHeight;
    const radius = Math.min(width, height) / 2;

    // Create SVG
    const svg = d3.select(svgRef.current)
      .attr('width', width)
      .attr('height', height)
      .append('g')
      .attr('transform', `translate(${width / 2},${height / 2})`);

    // Create pie generator
    const pie = d3.pie<PieData>()
      .value(d => d.value)
      .sort(null);

    // Create arc generator
    const arc = d3.arc<d3.PieArcDatum<PieData>>()
      .innerRadius(radius * 0.6)
      .outerRadius(radius * 0.8);

    const outerArc = d3.arc<d3.PieArcDatum<PieData>>()
      .innerRadius(radius * 0.9)
      .outerRadius(radius * 0.9);

    // Add slices
    const slices = svg.selectAll('path')
      .data(pie(data))
      .enter()
      .append('path')
      .attr('d', arc)
      .attr('fill', d => d.data.color)
      .attr('stroke', 'white')
      .style('stroke-width', '2px')
      .on('mouseover', function(event, d) {
        d3.select(this)
          .transition()
          .duration(200)
          .attr('transform', function(d) {
            const [x, y] = arc.centroid(d);
            return `translate(${x * 0.1},${y * 0.1})`;
          });

        tooltip
          .style('opacity', 1)
          .html(`
            <strong>${d.data.label}</strong><br/>
            ${(d.data.value * 100).toFixed(1)}%
          `)
          .style('left', `${event.pageX}px`)
          .style('top', `${event.pageY - 28}px`);
      })
      .on('mouseout', function() {
        d3.select(this)
          .transition()
          .duration(200)
          .attr('transform', 'translate(0,0)');

        tooltip.style('opacity', 0);
      });

    // Add labels
    const labels = svg.selectAll('text')
      .data(pie(data))
      .enter()
      .append('text')
      .attr('dy', '.35em')
      .text(d => `${d.data.label} (${(d.data.value * 100).toFixed(1)}%)`)
      .attr('transform', function(d) {
        const pos = outerArc.centroid(d);
        const midAngle = d.startAngle + (d.endAngle - d.startAngle) / 2;
        pos[0] = radius * 0.95 * (midAngle < Math.PI ? 1 : -1);
        return `translate(${pos})`;
      })
      .style('text-anchor', function(d) {
        const midAngle = d.startAngle + (d.endAngle - d.startAngle) / 2;
        return midAngle < Math.PI ? 'start' : 'end';
      })
      .style('font-size', '12px')
      .style('fill', '#424242');

    // Add connecting lines
    const polylines = svg.selectAll('polyline')
      .data(pie(data))
      .enter()
      .append('polyline')
      .attr('points', function(d) {
        const pos = outerArc.centroid(d);
        const midAngle = d.startAngle + (d.endAngle - d.startAngle) / 2;
        pos[0] = radius * 0.95 * (midAngle < Math.PI ? 1 : -1);
        return [arc.centroid(d), outerArc.centroid(d), pos];
      })
      .style('fill', 'none')
      .style('stroke', '#bdbdbd')
      .style('stroke-width', '1px');

    // Add tooltip
    const tooltip = d3.select('body').append('div')
      .attr('class', 'sentiment-chart-tooltip')
      .style('opacity', 0);

    // Cleanup
    return () => {
      tooltip.remove();
    };
  }, [distribution]);

  return (
    <div data-testid="sentiment-distribution" className="sentiment-distribution-chart">
      <svg ref={svgRef} />
    </div>
  );
}; 