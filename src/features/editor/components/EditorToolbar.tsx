import React from 'react';
import { useEditor } from '../contexts/EditorContext';
import { EditorStatusBarProps } from '../types';

export const EditorToolbar: React.FC<EditorStatusBarProps> = ({
  wordCount,
  readingTime,
  isAnalyzing = false,
}) => {
  const { config, updateConfig, state, undo, redo } = useEditor();

  return (
    <div className="editor-toolbar">
      <div className="flex items-center space-x-2">
        <button
          onClick={undo}
          disabled={!state.history?.canUndo}
          className="toolbar-btn"
          aria-label="Undo"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="w-4 h-4"
          >
            <path d="M3 7v6h6" />
            <path d="M21 17a9 9 0 00-9-9 9 9 0 00-6 2.3L3 13" />
          </svg>
        </button>
        <button
          onClick={redo}
          disabled={!state.history?.canRedo}
          className="toolbar-btn"
          aria-label="Redo"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="w-4 h-4"
          >
            <path d="M21 7v6h-6" />
            <path d="M3 17a9 9 0 019-9 9 9 0 016 2.3l3 2.7" />
          </svg>
        </button>
      </div>

      <div className="flex items-center space-x-4">
        <div className="flex items-center space-x-1">
          <span>{wordCount} words</span>
        </div>
        <div className="flex items-center space-x-1">
          <span>{readingTime} min read</span>
        </div>
      </div>

      <div className="flex items-center">
        <button
          onClick={() =>
            updateConfig({ theme: config.theme === 'light' ? 'dark' : 'light' })
          }
          className="toolbar-btn"
          aria-label="Toggle Theme"
        >
          {config.theme === 'light' ? (
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="w-4 h-4"
            >
              <path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z" />
            </svg>
          ) : (
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="w-4 h-4"
            >
              <circle cx="12" cy="12" r="5" />
              <line x1="12" y1="1" x2="12" y2="3" />
              <line x1="12" y1="21" x2="12" y2="23" />
              <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
              <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
              <line x1="1" y1="12" x2="3" y2="12" />
              <line x1="21" y1="12" x2="23" y2="12" />
              <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
              <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
            </svg>
          )}
        </button>
      </div>
    </div>
  );
};
