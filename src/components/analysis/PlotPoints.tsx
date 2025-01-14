import React from 'react';

interface PlotPointsProps {
  points: string[];
}

export const PlotPoints: React.FC<PlotPointsProps> = ({ points }) => {
  const [expandedPoint, setExpandedPoint] = React.useState<number | null>(null);

  if (points.length === 0) {
    return (
      <div className="plot-points empty">
        <h3>Plot Points</h3>
        <p className="empty-message">
          No significant plot points detected yet. Plot points will be identified based on key events and transitions in your story.
        </p>
      </div>
    );
  }

  return (
    <div className="plot-points">
      <h3>Plot Points</h3>

      <div className="plot-timeline">
        {points.map((point, index) => (
          <div
            key={index}
            className={`plot-point ${expandedPoint === index ? 'expanded' : ''}`}
            onClick={() => setExpandedPoint(expandedPoint === index ? null : index)}
          >
            <div className="point-marker">
              <div className="marker-dot" />
              <div className="marker-line" />
            </div>

            <div className="point-content">
              <div className="point-header">
                <span className="point-number">#{index + 1}</span>
                <div className="point-text">
                  {expandedPoint === index ? point : point.length > 100 ? `${point.slice(0, 100)}...` : point}
                </div>
              </div>

              {expandedPoint === index && (
                <div className="point-details">
                  <div className="point-analysis">
                    <div className="analysis-item">
                      <strong>Type:</strong>
                      <span>
                        {point.toLowerCase().includes('suddenly') ? 'Sudden Event' :
                         point.toLowerCase().includes('realized') ? 'Realization' :
                         point.toLowerCase().includes('decided') ? 'Decision' :
                         point.toLowerCase().includes('finally') ? 'Resolution' :
                         'Story Development'}
                      </span>
                    </div>

                    <div className="analysis-item">
                      <strong>Impact:</strong>
                      <span>
                        {index === 0 ? 'Opening Event' :
                         index === points.length - 1 ? 'Climactic Moment' :
                         'Plot Development'}
                      </span>
                    </div>
                  </div>

                  <div className="point-suggestion">
                    {index === 0 ? (
                      'This event sets up your story. Consider how it establishes the tone and introduces key elements.'
                    ) : index === points.length - 1 ? (
                      'This appears to be a significant moment. Consider its impact on the overall narrative arc.'
                    ) : (
                      'This event moves your story forward. Consider its connection to previous and upcoming events.'
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      <div className="plot-info-footer">
        <p>
          Click on any plot point to see detailed analysis and suggestions.
          Plot points are automatically detected based on significant events, decisions, and transitions in your story.
        </p>
      </div>
    </div>
  );
};
