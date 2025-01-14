import React from 'react';
import { RightPanelProps } from '../../types/ui';

export const RightPanel: React.FC<RightPanelProps> = ({
  analysisResults,
  isLoading,
  className,
}) => {
  if (isLoading) {
    return (
      <div className={`flex items-center justify-center ${className ?? ''}`}>
        <div className="text-center">
          <div className="mb-4 h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          <p className="text-sm text-text-light">Analyzing your story...</p>
        </div>
      </div>
    );
  }

  if (!analysisResults) {
    return (
      <div className={`flex items-center justify-center ${className ?? ''}`}>
        <div className="text-center">
          <p className="text-sm text-text-light">
            No analysis available. Write your story and click analyze to begin.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className={`flex flex-col gap-6 ${className ?? ''}`}>
      {/* Characters Section */}
      <section aria-labelledby="characters-heading">
        <h2
          id="characters-heading"
          className="mb-4 text-lg font-semibold text-text"
        >
          Characters
        </h2>
        <div className="space-y-3">
          {analysisResults.characters.map(character => (
            <div
              key={character.id}
              className="rounded-lg bg-surface-light p-4 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-md font-medium text-text">{character.name}</h3>
                <span className="text-sm text-text-light">{character.archetype}</span>
              </div>
              <div className="mt-2 flex items-center gap-2">
                <div className="h-2 flex-1 rounded-full bg-surface">
                  <div
                    className="h-full rounded-full bg-primary transition-all"
                    style={{ width: `${character.confidence * 100}%` }}
                  />
                </div>
                <span className="text-xs text-text-light">
                  {Math.round(character.confidence * 100)}%
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Relationships Section */}
      <section aria-labelledby="relationships-heading">
        <h2
          id="relationships-heading"
          className="mb-4 text-lg font-semibold text-text"
        >
          Relationships
        </h2>
        <div className="space-y-3">
          {analysisResults.relationships.map(relationship => (
            <div
              key={relationship.id}
              className="rounded-lg bg-surface-light p-4 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <div className="text-sm text-text">
                  {relationship.character1} → {relationship.character2}
                </div>
                <span className="text-xs text-text-light capitalize">
                  {relationship.type}
                </span>
              </div>
              <div className="mt-2 flex items-center gap-2">
                <div className="h-2 flex-1 rounded-full bg-surface">
                  <div
                    className="h-full rounded-full bg-primary transition-all"
                    style={{ width: `${relationship.strength * 100}%` }}
                  />
                </div>
                <span className="text-xs text-text-light">
                  {Math.round(relationship.strength * 100)}%
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Themes Section */}
      <section aria-labelledby="themes-heading">
        <h2
          id="themes-heading"
          className="mb-4 text-lg font-semibold text-text"
        >
          Themes
        </h2>
        <div className="space-y-3">
          {analysisResults.themes.map(theme => (
            <div
              key={theme.id}
              className="rounded-lg bg-surface-light p-4 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-medium text-text">{theme.name}</h3>
              </div>
              <div className="mt-2 flex items-center gap-2">
                <div className="h-2 flex-1 rounded-full bg-surface">
                  <div
                    className="h-full rounded-full bg-primary transition-all"
                    style={{ width: `${theme.weight * 100}%` }}
                  />
                </div>
                <span className="text-xs text-text-light">
                  {Math.round(theme.weight * 100)}%
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
