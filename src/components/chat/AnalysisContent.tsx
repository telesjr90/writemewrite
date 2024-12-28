import React from 'react';
import { ThumbsUp, ThumbsDown } from 'lucide-react';
import type { AnalysisResult, Character, Theme, PlotPoint } from '../../types';
import { AccessibleIcon } from '../shared/icons/AccessibleIcon';

interface AnalysisContentProps {
  analysis: AnalysisResult;
  onConfirm?: (confirmed: boolean) => void;
}

export const AnalysisContent = ({
  analysis,
  onConfirm,
}: AnalysisContentProps) => {
  const { textAnalysis, narrativeAnalysis, metadata } = analysis;

  return (
    <div className="text-sm text-gray-700">
      {/* Basic Statistics */}
      <div className="mb-4">
        <h3 className="font-medium mb-2">Basic Statistics</h3>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <span className="text-gray-500">Words:</span>{' '}
            {textAnalysis.wordCount}
          </div>
          <div>
            <span className="text-gray-500">Characters:</span>{' '}
            {textAnalysis.charCount}
          </div>
          <div>
            <span className="text-gray-500">Reading Time:</span>{' '}
            {textAnalysis.readingTime} min
          </div>
          <div>
            <span className="text-gray-500">Paragraphs:</span>{' '}
            {textAnalysis.paragraphCount}
          </div>
        </div>
      </div>

      {/* Characters */}
      <div className="mb-4">
        <h3 className="font-medium mb-2">Characters</h3>
        <ul className="space-y-2">
          {narrativeAnalysis.characters.map((character: Character) => (
            <li key={character.id} className="flex items-start gap-2">
              <div className="flex-1">
                <div className="font-medium">{character.name}</div>
                <div className="text-xs text-gray-500">
                  {character.type}
                </div>
                {character.description && (
                  <div className="text-xs mt-1">
                    {character.description}
                  </div>
                )}
                {character.attributes && (
                  <div className="text-xs text-gray-500 mt-1">
                    Strength: {character.attributes.strength} • 
                    Intelligence: {character.attributes.intelligence} • 
                    Charisma: {character.attributes.charisma}
                  </div>
                )}
              </div>
            </li>
          ))}
        </ul>
      </div>

      {/* Themes */}
      <div className="mb-4">
        <h3 className="font-medium mb-2">Themes</h3>
        <ul className="space-y-2">
          {narrativeAnalysis.themes.map((theme: Theme) => (
            <li key={theme.id} className="flex items-center gap-2">
              <div className="flex-1">
                <div className="font-medium">{theme.name}</div>
                {theme.description && (
                  <div className="text-xs text-gray-500">
                    {theme.description}
                  </div>
                )}
                <div className="text-xs text-gray-500">
                  Strength: {(theme.strength * 100).toFixed(0)}%
                </div>
              </div>
              <div className="w-20 h-2 bg-gray-200 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-blue-500 rounded-full"
                  style={{ width: `${theme.strength * 100}%` }}
                />
              </div>
            </li>
          ))}
        </ul>
      </div>

      {/* Plot Points */}
      <div className="mb-4">
        <h3 className="font-medium mb-2">Plot Points</h3>
        <ul className="space-y-2">
          {narrativeAnalysis.plotPoints.map((point: PlotPoint) => (
            <li key={point.id} className="flex items-start gap-2">
              <div className="flex-1">
                <div className="text-xs">{point.description}</div>
                <div className="text-xs text-gray-500 mt-1">
                  Importance: {(point.importance * 100).toFixed(0)}%
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>

      {/* Confidence and Actions */}
      <div className="mt-4 flex items-center justify-between text-xs text-gray-500">
        <div>
          Confidence: {(metadata.confidence * 100).toFixed(0)}%
        </div>
        {onConfirm && (
          <div className="flex gap-2">
            <button
              className="p-2 hover:bg-gray-100 rounded-full"
              onClick={() => onConfirm(true)}
            >
              <AccessibleIcon
                icon={ThumbsUp}
                label="Confirm Analysis"
                description="Click to confirm that the analysis is accurate"
                size={16}
              />
            </button>
            <button
              className="p-2 hover:bg-gray-100 rounded-full"
              onClick={() => onConfirm(false)}
            >
              <AccessibleIcon
                icon={ThumbsDown}
                label="Reject Analysis"
                description="Click to indicate that the analysis needs improvement"
                size={16}
              />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}; 