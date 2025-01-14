import React from 'react';
import { ThemeProgression } from '../../services/analysis/advancedAnalysis';

interface ThemeProgressionChartProps {
  progressions: ThemeProgression[];
}

export const ThemeProgressionChart: React.FC<ThemeProgressionChartProps> = ({
  progressions
}) => {
  const [selectedTheme, setSelectedTheme] = React.useState<string | null>(null);

  if (progressions.length === 0) {
    return (
      <div className="theme-progression-chart empty">
        <p>No theme progressions detected yet. Add more content to see how themes develop throughout your story.</p>
      </div>
    );
  }

  const getThemeColor = (theme: string): string => {
    const colors = [
      '#2196F3', // Blue
      '#4CAF50', // Green
      '#F44336', // Red
      '#9C27B0', // Purple
      '#FF9800', // Orange
      '#607D8B', // Blue Grey
      '#E91E63', // Pink
      '#009688', // Teal
    ];
    // Use hash of theme name to consistently assign colors
    const hash = theme.split('').reduce((acc, char) => char.charCodeAt(0) + acc, 0);
    return colors[hash % colors.length];
  };

  const getArcIcon = (arc: string): string => {
    switch (arc) {
      case 'rising':
        return '↗';
      case 'falling':
        return '↘';
      case 'fluctuating':
        return '↕';
      default:
        return '→';
    }
  };

  // Find the maximum paragraph index across all progressions
  const maxIndex = Math.max(
    ...progressions.flatMap(p => p.progression.map(point => point.index))
  );

  return (
    <div className="theme-progression-chart">
      <div className="themes-list">
        {progressions.map(theme => (
          <div
            key={theme.theme}
            className={`theme-item ${selectedTheme === theme.theme ? 'selected' : ''}`}
            onClick={() => setSelectedTheme(
              selectedTheme === theme.theme ? null : theme.theme
            )}
          >
            <div className="theme-header">
              <span
                className="theme-color"
                style={{ backgroundColor: getThemeColor(theme.theme) }}
              />
              <span className="theme-name">
                {theme.theme.charAt(0).toUpperCase() + theme.theme.slice(1)}
              </span>
              <span className="theme-arc">
                {getArcIcon(theme.arc)}
              </span>
            </div>
          </div>
        ))}
      </div>

      <div className="progression-chart">
        <svg
          viewBox={`0 0 100 ${progressions.length * 20 + 10}`}
          preserveAspectRatio="none"
          className="themes-chart"
        >
          {/* Background grid */}
          <g className="grid-lines">
            {[0, 25, 50, 75, 100].map(x => (
              <line
                key={`v-${x}`}
                x1={x}
                y1="0"
                x2={x}
                y2="100"
                stroke="#e0e0e0"
                strokeWidth="0.5"
              />
            ))}
          </g>

          {/* Theme progression lines */}
          {progressions.map((theme, index) => {
            const points = theme.progression.map(point => ({
              x: (point.index / maxIndex) * 100,
              y: index * 20 + 10,
              strength: point.strength
            }));

            if (points.length < 2) return null;

            // Create path data
            const pathData = points
              .map((point, i) => {
                const x = point.x;
                const y = point.y - point.strength * 10;
                return `${i === 0 ? 'M' : 'L'} ${x} ${y}`;
              })
              .join(' ');

            return (
              <g
                key={theme.theme}
                className={`theme-line ${
                  selectedTheme === theme.theme ? 'selected' : ''
                }`}
              >
                <path
                  d={pathData}
                  fill="none"
                  stroke={getThemeColor(theme.theme)}
                  strokeWidth="2"
                />
                {points.map((point, i) => (
                  <circle
                    key={i}
                    cx={point.x}
                    cy={point.y - point.strength * 10}
                    r="3"
                    fill={getThemeColor(theme.theme)}
                  />
                ))}
              </g>
            );
          })}
        </svg>
      </div>

      {selectedTheme && (
        <div className="theme-details">
          {progressions
            .find(p => p.theme === selectedTheme)
            ?.progression.map((point, index) => (
              <div key={index} className="progression-point">
                <div className="point-header">
                  <span className="point-strength">
                    Strength: {Math.round(point.strength * 100)}%
                  </span>
                  <span className="point-location">
                    Paragraph {point.index + 1}
                  </span>
                </div>
                <div className="point-context">
                  "{point.context.length > 150
                    ? point.context.slice(0, 150) + '...'
                    : point.context}"
                </div>
              </div>
            ))}
        </div>
      )}

      <div className="chart-info">
        <p>
          This chart shows how themes develop throughout your story.
          The height of each line indicates theme strength,
          and the arc icon shows the overall progression pattern.
          Click on a theme to see specific examples and context.
        </p>
      </div>
    </div>
  );
};
