import React, { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';

interface ThemePoint {
  chapter: number;
  strength: number;
}

interface Theme {
  theme: string;
  evolution: ThemePoint[];
}

interface ThemeEvolutionProps {
  themes: Theme[];
  onSelectTheme?: (theme: Theme) => void;
}

export const ThemeEvolution: React.FC<ThemeEvolutionProps> = ({
  themes,
  onSelectTheme
}) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const [smoothLines, setSmoothLines] = useState(false);
  const [normalize, setNormalize] = useState(false);
  const [filter, setFilter] = useState('');
  const [selectedThemes, setSelectedThemes] = useState<string[]>([]);
  const [showComparison, setShowComparison] = useState(false);
  const [hoveredTheme, setHoveredTheme] = useState<Theme | null>(null);

  useEffect(() => {
    if (!svgRef.current) return;

    const width = 800;
    const height = 400;
    const margin = { top: 20, right: 80, bottom: 30, left: 50 };
    const innerWidth = width - margin.left - margin.right;
    const innerHeight = height - margin.top - margin.bottom;

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    const filteredThemes = themes.filter(theme =>
      theme.theme.toLowerCase().includes(filter.toLowerCase())
    );

    const themesToDisplay = showComparison
      ? filteredThemes.filter(theme => selectedThemes.includes(theme.theme))
      : filteredThemes;

    const chapters = Array.from(
      new Set(themes.flatMap(t => t.evolution.map(e => e.chapter)))
    ).sort((a, b) => a - b);

    const x = d3.scaleLinear()
      .domain([Math.min(...chapters), Math.max(...chapters)])
      .range([0, innerWidth]);

    const y = d3.scaleLinear()
      .domain([0, normalize ? 1 : d3.max(themes.flatMap(t => t.evolution.map(e => e.strength))) || 1])
      .range([innerHeight, 0]);

    const line = d3.line<ThemePoint>()
      .x(d => x(d.chapter))
      .y(d => y(d.strength));

    if (smoothLines) {
      line.curve(d3.curveCatmullRom);
    }

    const g = svg.append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`);

    // Add X axis
    g.append('g')
      .attr('transform', `translate(0,${innerHeight})`)
      .call(d3.axisBottom(x).ticks(chapters.length))
      .selectAll('text')
      .text(d => `Chapter ${d}`);

    // Add Y axis
    g.append('g')
      .call(d3.axisLeft(y));

    // Add theme lines
    themesToDisplay.forEach((theme, i) => {
      const color = d3.schemeCategory10[i % 10];

      g.append('path')
        .datum(theme.evolution)
        .attr('class', 'line')
        .attr('data-testid', `theme-line-${theme.theme}`)
        .attr('d', line)
        .style('fill', 'none')
        .style('stroke', color)
        .style('stroke-width', 2)
        .on('mouseenter', () => setHoveredTheme(theme))
        .on('mouseleave', () => setHoveredTheme(null))
        .on('click', () => onSelectTheme && onSelectTheme(theme));

      // Add theme labels
      g.append('text')
        .attr('x', innerWidth + 10)
        .attr('y', y(theme.evolution[theme.evolution.length - 1].strength))
        .attr('dy', '0.35em')
        .style('fill', color)
        .text(theme.theme);
    });

    // Update data attributes for testing
    svg
      .attr('data-testid', 'theme-chart')
      .attr('data-smoothing', smoothLines.toString())
      .attr('data-normalize', normalize.toString());

  }, [themes, smoothLines, normalize, filter, selectedThemes, showComparison, onSelectTheme]);

  return (
    <div className="theme-evolution">
      <div className="controls">
        <div className="toggles">
          <label>
            <input
              type="checkbox"
              checked={smoothLines}
              onChange={e => setSmoothLines(e.target.checked)}
            />
            Smooth Lines
          </label>
          <label>
            <input
              type="checkbox"
              checked={normalize}
              onChange={e => setNormalize(e.target.checked)}
            />
            Normalize
          </label>
        </div>
        <div className="filters">
          <input
            type="text"
            value={filter}
            onChange={e => setFilter(e.target.value)}
            placeholder="Filter themes..."
          />
          <button onClick={() => setShowComparison(!showComparison)}>
            Compare Themes
          </button>
        </div>
      </div>

      {showComparison && (
        <div className="theme-selector">
          {themes.map(theme => (
            <label key={theme.theme}>
              <input
                type="checkbox"
                checked={selectedThemes.includes(theme.theme)}
                onChange={e => {
                  if (e.target.checked) {
                    setSelectedThemes([...selectedThemes, theme.theme]);
                  } else {
                    setSelectedThemes(selectedThemes.filter(t => t !== theme.theme));
                  }
                }}
              />
              {theme.theme}
            </label>
          ))}
        </div>
      )}

      <svg
        ref={svgRef}
        width="800"
        height="400"
      />

      {hoveredTheme && (
        <div className="theme-tooltip">
          <p>Theme: {hoveredTheme.theme}</p>
          <p>Strength: {hoveredTheme.evolution[hoveredTheme.evolution.length - 1].strength}</p>
        </div>
      )}

      <div className="chapter-markers">
        {Array.from(new Set(themes.flatMap(t => t.evolution.map(e => e.chapter)))).sort((a, b) => a - b).map(chapter => (
          <button key={chapter}>
            Chapter {chapter}
          </button>
        ))}
      </div>

      {showComparison && selectedThemes.length > 0 && (
        <div className="comparison-view" data-testid="comparison-chart">
          <h3>Theme Comparison</h3>
          {/* Add comparison chart implementation */}
        </div>
      )}
    </div>
  );
}; 