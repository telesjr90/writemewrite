import React, { useMemo } from 'react';
import { PlotStructureProps } from './types';

export const PlotStructure: React.FC<PlotStructureProps> = ({
  plotPoints,
  onPlotPointClick,
  selectedPointId,
}) => {
  // Sort plot points by line number
  const sortedPlotPoints = useMemo(
    () => [...plotPoints].sort((a, b) => a.startLine - b.startLine),
    [plotPoints]
  );

  // Group plot points by type
  const groupedPlotPoints = useMemo(() => {
    const groups: Record<string, typeof plotPoints> = {
      chapter: [],
      scene: [],
      event: [],
    };
    sortedPlotPoints.forEach(point => {
      groups[point.type].push(point);
    });
    return groups;
  }, [sortedPlotPoints]);

  return (
    <div className="space-y-6">
      {/* Chapters Section */}
      <div>
        <h3 className="mb-3 text-lg font-medium">Chapters</h3>
        <div className="space-y-3">
          {groupedPlotPoints.chapter.map(point => (
            <PlotPointCard
              key={point.id}
              point={point}
              onClick={() => onPlotPointClick(point.id)}
              isSelected={selectedPointId === point.id}
            />
          ))}
          {groupedPlotPoints.chapter.length === 0 && (
            <EmptyState message="No chapters detected" />
          )}
        </div>
      </div>

      {/* Scenes Section */}
      <div>
        <h3 className="mb-3 text-lg font-medium">Key Scenes</h3>
        <div className="space-y-3">
          {groupedPlotPoints.scene.map(point => (
            <PlotPointCard
              key={point.id}
              point={point}
              onClick={() => onPlotPointClick(point.id)}
              isSelected={selectedPointId === point.id}
            />
          ))}
          {groupedPlotPoints.scene.length === 0 && (
            <EmptyState message="No scenes detected" />
          )}
        </div>
      </div>

      {/* Events Section */}
      <div>
        <h3 className="mb-3 text-lg font-medium">Important Events</h3>
        <div className="space-y-3">
          {groupedPlotPoints.event.map(point => (
            <PlotPointCard
              key={point.id}
              point={point}
              onClick={() => onPlotPointClick(point.id)}
              isSelected={selectedPointId === point.id}
            />
          ))}
          {groupedPlotPoints.event.length === 0 && (
            <EmptyState message="No events detected" />
          )}
        </div>
      </div>
    </div>
  );
};

// Helper Components
const PlotPointCard: React.FC<{
  point: PlotStructureProps['plotPoints'][0];
  onClick: () => void;
  isSelected: boolean;
}> = ({ point, onClick, isSelected }) => (
  <div
    className={`cursor-pointer rounded-lg border p-4 transition-all hover:border-blue-500 ${
      isSelected ? 'border-blue-500 bg-blue-50' : 'border-gray-200'
    }`}
    onClick={onClick}
  >
    <div className="flex items-center justify-between">
      <h4 className="font-medium">{point.title}</h4>
      <span className="text-sm text-gray-500">
        Lines {point.startLine}-{point.endLine}
      </span>
    </div>

    {/* Summary */}
    <p className="mt-2 text-sm text-gray-600 line-clamp-2">{point.summary}</p>

    {/* Characters */}
    {point.characters.length > 0 && (
      <div className="mt-3">
        <div className="mb-1 text-xs font-medium text-gray-500">Characters</div>
        <div className="flex flex-wrap gap-2">
          {point.characters.slice(0, 3).map((char, index) => (
            <span
              key={index}
              className="rounded-full bg-gray-100 px-2 py-1 text-xs text-gray-600"
            >
              {char}
            </span>
          ))}
          {point.characters.length > 3 && (
            <span className="rounded-full bg-gray-100 px-2 py-1 text-xs text-gray-500">
              +{point.characters.length - 3}
            </span>
          )}
        </div>
      </div>
    )}

    {/* Themes */}
    {point.themes.length > 0 && (
      <div className="mt-2">
        <div className="mb-1 text-xs font-medium text-gray-500">Themes</div>
        <div className="flex flex-wrap gap-2">
          {point.themes.slice(0, 2).map((theme, index) => (
            <span
              key={index}
              className="rounded-full bg-blue-100 px-2 py-1 text-xs text-blue-600"
            >
              {theme}
            </span>
          ))}
          {point.themes.length > 2 && (
            <span className="rounded-full bg-blue-100 px-2 py-1 text-xs text-blue-600">
              +{point.themes.length - 2}
            </span>
          )}
        </div>
      </div>
    )}

    {/* Tension Indicator */}
    <div className="mt-3">
      <div className="flex items-center justify-between text-xs text-gray-500">
        <span>Tension</span>
        <span>{(point.tension * 100).toFixed(0)}%</span>
      </div>
      <div className="mt-1 h-1 overflow-hidden rounded-full bg-gray-200">
        <div
          className="h-full bg-orange-500 transition-all"
          style={{ width: `${point.tension * 100}%` }}
        />
      </div>
    </div>
  </div>
);

const EmptyState: React.FC<{ message: string }> = ({ message }) => (
  <div className="flex h-24 items-center justify-center rounded-lg border-2 border-dashed border-gray-200">
    <span className="text-gray-500">{message}</span>
  </div>
);
