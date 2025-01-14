import React from 'react';
import { EmotionalPoint } from '../../services/analysis/advancedAnalysis';

interface EmotionalArcChartProps {
  emotionalPoints: EmotionalPoint[];
}

export const EmotionalArcChart: React.FC<EmotionalArcChartProps> = ({
  emotionalPoints
}) => {
  if (emotionalPoints.length === 0) {
    return (
      <div className="emotional-arc-chart empty">
        <p>No emotional patterns detected yet. Add more content to see emotional progression.</p>
      </div>
    );
  }

  const emotions = Array.from(new Set(emotionalPoints.map(p => p.emotion)));
  const maxIndex = Math.max(...emotionalPoints.map(p => p.index));

  const getEmotionColor = (emotion: string): string => {
    const colors: Record<string, string> = {
      joy: '#4CAF50',
      sadness: '#2196F3',
      anger: '#F44336',
      fear: '#9C27B0',
      surprise: '#FF9800'
    };
    return colors[emotion] || '#757575';
  };

  const normalizeY = (value: number): number => {
    return 100 - value * 100; // Convert to percentage, invert for SVG coordinates
  };

  const normalizeX = (index: number): number => {
    return (index / maxIndex) * 100;
  };

  // Group points by emotion
  const emotionGroups = emotions.map(emotion => {
    const points = emotionalPoints
      .filter(p => p.emotion === emotion)
      .sort((a, b) => a.index - b.index);

    if (points.length === 0) return null;

    // Create path data
    const pathData = points
      .map((point, i) => {
        const x = normalizeX(point.index);
        const y = normalizeY(point.intensity);
        return `${i === 0 ? 'M' : 'L'} ${x} ${y}`;
      })
      .join(' ');

    return {
      emotion,
      pathData,
      points
    };
  }).filter(Boolean);

  return (
    <div className="emotional-arc-chart">
      <div className="chart-container">
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="emotion-chart"
        >
          {/* Grid lines */}
          <g className="grid-lines">
            {[0, 25, 50, 75, 100].map(y => (
              <line
                key={`h-${y}`}
                x1="0"
                y1={y}
                x2="100"
                y2={y}
                stroke="#e0e0e0"
                strokeWidth="0.5"
              />
            ))}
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

          {/* Emotion lines */}
          {emotionGroups.map(group => (
            <g key={group.emotion} className="emotion-line">
              <path
                d={group.pathData}
                fill="none"
                stroke={getEmotionColor(group.emotion)}
                strokeWidth="2"
              />
              {/* Data points */}
              {group.points.map((point, i) => (
                <circle
                  key={`${point.emotion}-${i}`}
                  cx={normalizeX(point.index)}
                  cy={normalizeY(point.intensity)}
                  r="3"
                  fill={getEmotionColor(point.emotion)}
                />
              ))}
            </g>
          ))}
        </svg>
      </div>

      <div className="chart-legend">
        {emotions.map(emotion => (
          <div key={emotion} className="legend-item">
            <span
              className="color-dot"
              style={{ backgroundColor: getEmotionColor(emotion) }}
            />
            <span className="emotion-label">
              {emotion.charAt(0).toUpperCase() + emotion.slice(1)}
            </span>
          </div>
        ))}
      </div>

      <div className="chart-info">
        <p>
          This chart shows the emotional progression throughout your text.
          Each line represents a different emotion, with intensity shown on the vertical axis
          and story progression on the horizontal axis.
        </p>
      </div>
    </div>
  );
};
