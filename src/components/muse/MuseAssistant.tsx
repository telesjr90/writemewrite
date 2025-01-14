import React, { FC, useState, useCallback } from 'react';
import { useMuseAI } from '../../hooks/useMuseAI';
import { WritingContext } from '../../types/muse';
import { StyleAnalysisView } from './StyleAnalysisView';
import { SuggestionsPanel } from './SuggestionsPanel';

interface MuseAssistantProps {
  content: string;
  selection?: {
    start: number;
    end: number;
  };
  cursorPosition: number;
  onSuggestionApply: (suggestion: string) => void;
}

export const MuseAssistant = ({
  content,
  selection,
  cursorPosition,
  onSuggestionApply
}: MuseAssistantProps): React.ReactElement => {
  const [activeTab, setActiveTab] = useState<'suggestions' | 'style'>('suggestions');

  const context: WritingContext = {
    content,
    selection,
    cursor: cursorPosition,
    previousContext: content.slice(Math.max(0, cursorPosition - 500), cursorPosition),
    nextContext: content.slice(cursorPosition, Math.min(content.length, cursorPosition + 500))
  };

  const { suggestions, styleAnalysis, isLoading, error } = useMuseAI(context);

  const handleSuggestionApply = useCallback((content: string) => {
    onSuggestionApply(content);
  }, [onSuggestionApply]);

  if (error) {
    return (
      <div className="muse-assistant muse-error">
        <p>Error: {error}</p>
      </div>
    );
  }

  return (
    <div className="muse-assistant">
      <div className="muse-tabs">
        <button
          className={`muse-tab ${activeTab === 'suggestions' ? 'active' : ''}`}
          onClick={() => setActiveTab('suggestions')}
        >
          Suggestions
        </button>
        <button
          className={`muse-tab ${activeTab === 'style' ? 'active' : ''}`}
          onClick={() => setActiveTab('style')}
        >
          Style Analysis
        </button>
      </div>

      <div className="muse-content">
        {isLoading ? (
          <div className="muse-loading">
            <span>Analyzing content...</span>
          </div>
        ) : activeTab === 'suggestions' ? (
          <SuggestionsPanel
            suggestions={suggestions}
            onApply={handleSuggestionApply}
          />
        ) : (
          <StyleAnalysisView analysis={styleAnalysis} />
        )}
      </div>
    </div>
  );
}; 