import React from 'react';
import { Editor } from '../editor/Editor';
import { MaterialIcon } from '../ui/MaterialIcon';

interface MainContentProps {
  content: string;
  onContentChange: (content: string) => void;
  wordCount: number;
  readingTime: string;
  onSave: () => void;
  onAnalyze: () => void;
  isAnalyzing: boolean;
}

export const MainContent: React.FC<MainContentProps> = ({
  content,
  onContentChange,
  wordCount,
  readingTime,
  onSave,
  onAnalyze,
  isAnalyzing,
}) => {
  return (
    <main className="main-content flex flex-col flex-1 overflow-hidden">
      {/* Toolbar */}
      <div className="toolbar flex items-center justify-between px-4 py-2 border-b border-gray-200 bg-white">
        <div className="flex items-center space-x-4">
          <button
            onClick={onSave}
            className="flex items-center px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-100 rounded-lg transition-colors duration-200"
          >
            <MaterialIcon>save</MaterialIcon>
            <span className="ml-2">Save</span>
          </button>

          <button
            onClick={onAnalyze}
            disabled={isAnalyzing}
            className={`flex items-center px-3 py-1.5 text-sm rounded-lg transition-colors duration-200 ${
              isAnalyzing
                ? 'text-gray-400 bg-gray-100 cursor-not-allowed'
                : 'text-gray-700 hover:bg-gray-100'
            }`}
          >
            <MaterialIcon>analytics</MaterialIcon>
            <span className="ml-2">
              {isAnalyzing ? 'Analyzing...' : 'Analyze'}
            </span>
          </button>
        </div>

        <div className="flex items-center space-x-4 text-sm text-gray-500">
          <div className="flex items-center">
            <MaterialIcon>description</MaterialIcon>
            <span className="ml-2">{wordCount} words</span>
          </div>
          <div className="flex items-center">
            <MaterialIcon>schedule</MaterialIcon>
            <span className="ml-2">{readingTime} read</span>
          </div>
        </div>
      </div>

      {/* Editor */}
      <div className="editor-container flex-1 overflow-hidden">
        <Editor
          value={content}
          onChange={onContentChange}
          className="h-full w-full"
        />
      </div>

      {/* Status Bar */}
      <div className="status-bar flex items-center justify-between px-4 py-1.5 border-t border-gray-200 bg-white text-xs text-gray-500">
        <div className="flex items-center space-x-4">
          <span>Auto-saved</span>
          <span>Markdown</span>
        </div>
        <div className="flex items-center space-x-4">
          <button className="hover:text-gray-700">
            <MaterialIcon>help_outline</MaterialIcon>
          </button>
          <button className="hover:text-gray-700">
            <MaterialIcon>settings</MaterialIcon>
          </button>
        </div>
      </div>
    </main>
  );
};
