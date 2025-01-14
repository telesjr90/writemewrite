import React, { useEffect, useRef } from 'react';
import { CharacterRelationship } from '../../services/analysis/advancedAnalysis';

interface CharacterNetworkProps {
  relationships: CharacterRelationship[];
}

interface Node {
  id: string;
  label: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
}

interface Link {
  source: Node;
  target: Node;
  strength: number;
  sentiment: number;
}

export const CharacterNetwork: React.FC<CharacterNetworkProps> = ({
  relationships
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [selectedNode, setSelectedNode] = React.useState<string | null>(null);

  if (relationships.length === 0) {
    return (
      <div className="character-network empty">
        <p>No character relationships detected yet. Add more interactions between characters to see their connections.</p>
      </div>
    );
  }

  // Create nodes and links from relationships
  const nodes: Node[] = Array.from(
    new Set(
      relationships.flatMap(r => [r.character1, r.character2])
    )
  ).map(name => ({
    id: name,
    label: name,
    x: Math.random() * 800,
    y: Math.random() * 600,
    vx: 0,
    vy: 0
  }));

  const links: Link[] = relationships.map(r => ({
    source: nodes.find(n => n.id === r.character1)!,
    target: nodes.find(n => n.id === r.character2)!,
    strength: r.strength,
    sentiment: r.sentiment
  }));

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set up canvas
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);

    // Force simulation parameters
    const repulsion = 200;
    const springLength = 100;
    const springStrength = 0.1;
    const damping = 0.8;

    function tick() {
      // Apply forces
      for (const node of nodes) {
        node.vx = 0;
        node.vy = 0;

        // Repulsion between nodes
        for (const other of nodes) {
          if (node === other) continue;
          const dx = other.x - node.x;
          const dy = other.y - node.y;
          const distance = Math.sqrt(dx * dx + dy * dy);
          if (distance === 0) continue;
          const force = repulsion / (distance * distance);
          node.vx -= (dx / distance) * force;
          node.vy -= (dy / distance) * force;
        }
      }

      // Spring forces for links
      for (const link of links) {
        const dx = link.target.x - link.source.x;
        const dy = link.target.y - link.source.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        if (distance === 0) continue;
        const force = (distance - springLength) * springStrength * link.strength;
        const fx = (dx / distance) * force;
        const fy = (dy / distance) * force;
        link.source.vx += fx;
        link.source.vy += fy;
        link.target.vx -= fx;
        link.target.vy -= fy;
      }

      // Update positions
      for (const node of nodes) {
        node.vx *= damping;
        node.vy *= damping;
        node.x += node.vx;
        node.y += node.vy;
        // Keep nodes within bounds
        node.x = Math.max(50, Math.min(canvas.width / dpr - 50, node.x));
        node.y = Math.max(50, Math.min(canvas.height / dpr - 50, node.y));
      }

      // Draw
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Draw links
      for (const link of links) {
        ctx.beginPath();
        ctx.moveTo(link.source.x, link.source.y);
        ctx.lineTo(link.target.x, link.target.y);
        ctx.strokeStyle = link.sentiment > 0 ? '#4CAF50' : link.sentiment < 0 ? '#F44336' : '#9E9E9E';
        ctx.lineWidth = link.strength * 5;
        ctx.stroke();
      }

      // Draw nodes
      for (const node of nodes) {
        ctx.beginPath();
        ctx.arc(node.x, node.y, 20, 0, 2 * Math.PI);
        ctx.fillStyle = node.id === selectedNode ? '#2196F3' : '#607D8B';
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(node.label, node.x, node.y);
      }

      requestAnimationFrame(tick);
    }

    // Handle mouse interactions
    function handleMouseMove(event: MouseEvent) {
      const rect = canvas.getBoundingClientRect();
      const x = (event.clientX - rect.left) * dpr;
      const y = (event.clientY - rect.top) * dpr;

      // Check if mouse is over any node
      for (const node of nodes) {
        const dx = x - node.x * dpr;
        const dy = y - node.y * dpr;
        if (dx * dx + dy * dy < 400 * dpr * dpr) {
          setSelectedNode(node.id);
          return;
        }
      }
      setSelectedNode(null);
    }

    canvas.addEventListener('mousemove', handleMouseMove);
    tick();

    return () => {
      canvas.removeEventListener('mousemove', handleMouseMove);
    };
  }, [relationships]);

  return (
    <div className="character-network">
      <canvas
        ref={canvasRef}
        style={{ width: '100%', height: '400px' }}
      />

      {selectedNode && (
        <div className="relationship-details">
          <h4>{selectedNode}</h4>
          <div className="relationships-list">
            {relationships
              .filter(r => r.character1 === selectedNode || r.character2 === selectedNode)
              .map((rel, index) => (
                <div key={index} className="relationship-item">
                  <span className="character-name">
                    {rel.character1 === selectedNode ? rel.character2 : rel.character1}
                  </span>
                  <div className="relationship-stats">
                    <span className="strength">
                      Strength: {Math.round(rel.strength * 100)}%
                    </span>
                    <span className="sentiment">
                      Sentiment: {rel.sentiment > 0 ? 'Positive' : rel.sentiment < 0 ? 'Negative' : 'Neutral'}
                    </span>
                  </div>
                  {rel.interactions.map((interaction, i) => (
                    <div key={i} className="interaction">
                      "{interaction.length > 100 ? interaction.slice(0, 100) + '...' : interaction}"
                    </div>
                  ))}
                </div>
              ))}
          </div>
        </div>
      )}

      <div className="network-info">
        <p>
          This network shows relationships between characters.
          Line thickness indicates relationship strength,
          and color indicates sentiment (green for positive, red for negative).
          Hover over a character to see detailed interactions.
        </p>
      </div>
    </div>
  );
};
