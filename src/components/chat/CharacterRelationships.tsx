import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import type { Character } from '../../types';

interface CharacterRelationshipsProps {
    characters: Character[];
    onNodeClick?: (character: Character) => void;
    onRelationshipClick?: (source: Character, target: Character) => void;
}

interface SimulationNode extends d3.SimulationNodeDatum {
    id: string;
    name: string;
    x?: number;
    y?: number;
}

interface SimulationLink {
    source: SimulationNode;
    target: SimulationNode;
    type: string;
    strength: number;
}

export const CharacterRelationships = ({
    characters,
    onNodeClick,
    onRelationshipClick
}: CharacterRelationshipsProps): JSX.Element => {
    const svgRef = useRef<SVGSVGElement>(null);

    useEffect(() => {
        if (!svgRef.current || !characters.length) return;

        const width = 600;
        const height = 400;

        // Clear previous content
        d3.select(svgRef.current).selectAll("*").remove();

        const svg = d3.select(svgRef.current)
            .attr("width", width)
            .attr("height", height);

        // Create nodes data first
        const nodes: SimulationNode[] = characters.map((char: Character) => ({
            id: char.id,
            name: char.name,
            x: undefined,
            y: undefined
        }));

        // Create links data using the nodes
        const links: SimulationLink[] = characters.flatMap((char: Character) => 
            char.relationships.map((rel) => {
                const source = nodes.find(n => n.id === char.id);
                const target = nodes.find(n => n.id === rel.characterId);
                if (!source || !target) return null;
                return {
                    source,
                    target,
                    type: rel.type,
                    strength: rel.strength
                };
            }).filter((link): link is SimulationLink => link !== null)
        );

        // Create force simulation
        const simulation = d3.forceSimulation<SimulationNode>(nodes)
            .force("link", d3.forceLink<SimulationNode, SimulationLink>(links)
                .id((d: SimulationNode) => d.id)
                .distance(100))
            .force("charge", d3.forceManyBody().strength(-100))
            .force("center", d3.forceCenter(width / 2, height / 2));

        // Draw links
        const link = svg.append("g")
            .selectAll<SVGLineElement, SimulationLink>("line")
            .data(links)
            .join("line")
            .attr("stroke", "#999")
            .attr("stroke-opacity", 0.6)
            .attr("stroke-width", (d: SimulationLink) => d.strength * 3)
            .attr("data-testid", (d: SimulationLink) => 
                `relationship-${d.source.id}-${d.target.id}`)
            .on("click", (_event: MouseEvent, d: SimulationLink) => {
                if (onRelationshipClick) {
                    const source = characters.find((c: Character) => c.id === d.source.id);
                    const target = characters.find((c: Character) => c.id === d.target.id);
                    if (source && target) {
                        onRelationshipClick(source, target);
                    }
                }
            });

        // Draw nodes
        const node = svg.append("g")
            .selectAll<SVGCircleElement, SimulationNode>("circle")
            .data(nodes)
            .join("circle")
            .attr("r", 5)
            .attr("fill", "#69b3a2")
            .call(drag(simulation))
            .on("click", (_event: MouseEvent, d: SimulationNode) => {
                const character = characters.find((c: Character) => c.id === d.id);
                if (onNodeClick && character) {
                    onNodeClick(character);
                }
            });

        // Add labels
        const label = svg.append("g")
            .selectAll<SVGTextElement, SimulationNode>("text")
            .data(nodes)
            .join("text")
            .text((d: SimulationNode) => d.name)
            .attr("font-size", 10)
            .attr("dx", 8)
            .attr("dy", 3);

        simulation.on("tick", () => {
            link
                .attr("x1", (d: SimulationLink) => d.source.x ?? 0)
                .attr("y1", (d: SimulationLink) => d.source.y ?? 0)
                .attr("x2", (d: SimulationLink) => d.target.x ?? 0)
                .attr("y2", (d: SimulationLink) => d.target.y ?? 0);

            node
                .attr("cx", (d: SimulationNode) => d.x ?? 0)
                .attr("cy", (d: SimulationNode) => d.y ?? 0);

            label
                .attr("x", (d: SimulationNode) => d.x ?? 0)
                .attr("y", (d: SimulationNode) => d.y ?? 0);
        });

        // Drag functionality
        function drag(simulation: d3.Simulation<SimulationNode, undefined>) {
            function dragstarted(event: d3.D3DragEvent<SVGCircleElement, SimulationNode, unknown>) {
                if (!event.active) simulation.alphaTarget(0.3).restart();
                event.subject.fx = event.subject.x;
                event.subject.fy = event.subject.y;
            }

            function dragged(event: d3.D3DragEvent<SVGCircleElement, SimulationNode, unknown>) {
                event.subject.fx = event.x;
                event.subject.fy = event.y;
            }

            function dragended(event: d3.D3DragEvent<SVGCircleElement, SimulationNode, unknown>) {
                if (!event.active) simulation.alphaTarget(0);
                event.subject.fx = null;
                event.subject.fy = null;
            }

            return d3.drag<SVGCircleElement, SimulationNode>()
                .on("start", dragstarted)
                .on("drag", dragged)
                .on("end", dragended);
        }

        return () => {
            simulation.stop();
        };
    }, [characters, onNodeClick, onRelationshipClick]);

    return (
        <div className="relative w-full h-full min-h-[400px]">
            <svg 
                ref={svgRef} 
                className="w-full h-full"
                aria-label="Character relationship visualization"
            />
        </div>
    );
}; 