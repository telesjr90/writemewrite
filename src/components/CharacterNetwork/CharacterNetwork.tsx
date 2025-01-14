import { Box, Theme, Typography, useTheme } from '@mui/material';
import * as d3 from 'd3';
import React, { useEffect, useRef } from 'react';
import { Character, NetworkData, NetworkLink } from '../../types';

interface CharacterNetworkProps {
  data: NetworkData;
  onNodeClick?: (character: Character) => void;
  onLinkClick?: (link: NetworkLink) => void;
}

interface SimulationNode extends d3.SimulationNodeDatum {
  id: string;
  name: string;
  description: string;
  importance: number;
  type: string;
  role: string;
}

interface SimulationLink extends d3.SimulationLinkDatum<SimulationNode> {
  type: string;
  strength: number;
  description: string;
}

export const CharacterNetwork: React.FC<CharacterNetworkProps> = ({
  data,
  onNodeClick,
  onLinkClick
}) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const theme = useTheme<Theme>();

  useEffect(() => {
    if (!svgRef.current || !data.nodes.length) return;

    // Clear previous content
    d3.select(svgRef.current).selectAll('*').remove();

    const width = 800;
    const height = 600;

    // Create SVG with ARIA label
    const svg = d3.select(svgRef.current)
      .attr('width', width)
      .attr('height', height)
      .attr('role', 'img')
      .attr('aria-label', 'Character relationship network visualization');

    // Create container group for zoom
    const g = svg.append('g')
      .attr('aria-label', 'Network container');

    // Add zoom behavior
    const zoom = d3.zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.1, 4])
      .on('zoom', (event: d3.D3ZoomEvent<SVGSVGElement, unknown>) => {
        g.attr('transform', event.transform.toString());
      });

    svg.call(zoom);

    // Prepare simulation data
    const nodes: SimulationNode[] = data.nodes.map((node: Character) => ({
      id: node.id,
      name: node.name,
      description: node.description,
      importance: node.importance,
      type: node.type,
      role: node.role
    }));

    const links: SimulationLink[] = data.links.map((link: NetworkLink) => ({
      source: link.source,
      target: link.target,
      type: link.type,
      strength: link.strength,
      description: link.description
    }));

    // Create force simulation
    const simulation = d3.forceSimulation<SimulationNode>(nodes)
      .force('link', d3.forceLink<SimulationNode, SimulationLink>(links).id(d => d.id))
      .force('charge', d3.forceManyBody().strength(-100))
      .force('center', d3.forceCenter(width / 2, height / 2));

    // Create links
    const linkElements = g.selectAll('.link')
      .data(links)
      .enter()
      .append('line')
      .attr('class', 'link')
      .attr('data-testid', 'network-link')
      .attr('role', 'graphics-symbol')
      .attr('aria-label', d => `Relationship: ${d.description}`)
      .style('stroke', theme.palette.text.secondary)
      .style('stroke-width', d => d.strength * 2)
      .style('cursor', onLinkClick ? 'pointer' : 'default')
      .on('click', (event: MouseEvent, d: SimulationLink) => {
        if (onLinkClick) {
          const link = data.links.find(l =>
            l.source === (d.source as SimulationNode).id &&
            l.target === (d.target as SimulationNode).id
          );
          if (link) onLinkClick(link);
        }
      });

    // Create nodes
    const nodeElements = g.selectAll('.node')
      .data(nodes)
      .enter()
      .append('g')
      .attr('class', 'node')
      .attr('data-testid', 'network-node')
      .attr('role', 'button')
      .attr('aria-label', d => `Character: ${d.name}, ${d.description}`)
      .style('cursor', onNodeClick ? 'pointer' : 'default')
      .call(d3.drag<SVGGElement, SimulationNode>()
        .on('start', dragstarted)
        .on('drag', dragged)
        .on('end', dragended));

    // Add circles to nodes
    nodeElements.append('circle')
      .attr('r', d => d.importance * 5)
      .style('fill', d => {
        switch (d.type) {
          case 'main':
            return theme.palette.primary.main;
          case 'supporting':
            return theme.palette.secondary.main;
          default:
            return theme.palette.grey[500];
        }
      })
      .style('stroke', d => {
        switch (d.role) {
          case 'protagonist':
            return theme.palette.success.main;
          case 'antagonist':
            return theme.palette.error.main;
          default:
            return theme.palette.grey[300];
        }
      })
      .style('stroke-width', 2);

    // Add labels to nodes
    nodeElements.append('text')
      .text(d => d.name)
      .attr('dx', 12)
      .attr('dy', 4)
      .style('fill', theme.palette.text.primary)
      .style('font-size', '12px')
      .style('pointer-events', 'none');

    // Add tooltips
    const tooltip = d3.select('body')
      .append('div')
      .attr('role', 'tooltip')
      .style('position', 'absolute')
      .style('background', theme.palette.background.paper)
      .style('padding', '10px')
      .style('border-radius', '5px')
      .style('visibility', 'hidden')
      .style('pointer-events', 'none')
      .style('box-shadow', '0 2px 4px rgba(0,0,0,0.2)')
      .style('z-index', '1000');

    // Node hover events
    nodeElements
      .on('mouseenter', (event: MouseEvent, d: SimulationNode) => {
        tooltip
          .style('visibility', 'visible')
          .html(`
            <strong>${d.name}</strong><br/>
            ${d.description}<br/>
            Role: ${d.role}<br/>
            Type: ${d.type}
          `)
          .style('left', (event.pageX + 10) + 'px')
          .style('top', (event.pageY - 10) + 'px');
      })
      .on('mouseleave', () => {
        tooltip.style('visibility', 'hidden');
      })
      .on('click', (event: MouseEvent, d: SimulationNode) => {
        if (onNodeClick) {
          const character = data.nodes.find(n => n.id === d.id);
          if (character) onNodeClick(character);
        }
      })
      .on('keypress', (event: KeyboardEvent, d: SimulationNode) => {
        if (event.key === 'Enter' && onNodeClick) {
          const character = data.nodes.find(n => n.id === d.id);
          if (character) onNodeClick(character);
        }
      });

    // Link hover events
    linkElements
      .on('mouseenter', (event: MouseEvent, d: SimulationLink) => {
        tooltip
          .style('visibility', 'visible')
          .html(`
            <strong>${d.type}</strong><br/>
            ${d.description}<br/>
            Strength: ${d.strength}
          `)
          .style('left', (event.pageX + 10) + 'px')
          .style('top', (event.pageY - 10) + 'px');
      })
      .on('mouseleave', () => {
        tooltip.style('visibility', 'hidden');
      });

    // Update positions on simulation tick
    simulation.on('tick', () => {
      linkElements
        .attr('x1', d => (d.source as SimulationNode).x!)
        .attr('y1', d => (d.source as SimulationNode).y!)
        .attr('x2', d => (d.target as SimulationNode).x!)
        .attr('y2', d => (d.target as SimulationNode).y!);

      nodeElements.attr('transform', d => `translate(${d.x},${d.y})`);
    });

    // Drag functions
    function dragstarted(event: d3.D3DragEvent<SVGGElement, SimulationNode, unknown>, d: SimulationNode) {
      if (!event.active) simulation.alphaTarget(0.3).restart();
      d.fx = d.x;
      d.fy = d.y;
    }

    function dragged(event: d3.D3DragEvent<SVGGElement, SimulationNode, unknown>, d: SimulationNode) {
      d.fx = event.x;
      d.fy = event.y;
    }

    function dragended(event: d3.D3DragEvent<SVGGElement, SimulationNode, unknown>, d: SimulationNode) {
      if (!event.active) simulation.alphaTarget(0);
      d.fx = null;
      d.fy = null;
    }

    // Cleanup
    return () => {
      simulation.stop();
      tooltip.remove();
    };
  }, [data, theme, onNodeClick, onLinkClick]);

  if (!data.nodes.length) {
    return (
      <Box
        display="flex"
        justifyContent="center"
        alignItems="center"
        height="100%"
        data-testid="character-network"
        role="alert"
      >
        <Typography variant="h6" color="text.secondary">
          No character data available
        </Typography>
      </Box>
    );
  }

  return (
    <svg
      ref={svgRef}
      data-testid="character-network"
      style={{
        width: '100%',
        height: '100%',
        minHeight: '600px',
      }}
      tabIndex={0}
      aria-label="Character relationship network"
    />
  );
};
