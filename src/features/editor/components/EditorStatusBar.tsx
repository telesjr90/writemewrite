import React from 'react';
import { EditorStatusBarProps } from '../types';

export const EditorStatusBar: React.FC<EditorStatusBarProps> = ({
  wordCount,
  readingTime,
  isAnalyzing,
}) => {
  return (
    <div className="editor-status-bar">
      <div className="flex items-center space-x-4">
        <div className="flex items-center space-x-1">
          <span className="text-sm text-gray-600">Words: {wordCount}</span>
        </div>
        <div className="flex items-center space-x-1">
          <span className="text-sm text-gray-600">
            Reading time: {readingTime} min
          </span>
        </div>
        <div className="flex items-center space-x-1">
          <span className="text-sm text-gray-600">UTF-8</span>
        </div>
        <div className="flex items-center space-x-1">
          <span className="text-sm text-gray-600">Ln 1, Col 1</span>
        </div>
      </div>

      {isAnalyzing && (
        <div className="flex items-center">
          <span className="text-sm text-blue-600">Analyzing...</span>
        </div>
      )}
    </div>
  );
};
