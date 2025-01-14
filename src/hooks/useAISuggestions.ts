import { useState, useCallback } from 'react';
import { analyzeWithAI } from '../services/aiService';
import { AISuggestion, AIAnalysisOptions } from '../types/ai';

export const useAISuggestions = () => {
  const [suggestions, setSuggestions] = useState<AISuggestion[]>([]);
  const [loading, setLoading] = useState(false);

  const getSuggestions = useCallback(async (
    text: string,
    options?: AIAnalysisOptions
  ) => {
    try {
      setLoading(true);
      const response = await analyzeWithAI(text, options);
      setSuggestions(response.suggestions);
      return response.suggestions;
    } catch (error) {
      console.error('Failed to get AI suggestions:', error);
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  const applySuggestion = useCallback((suggestion: AISuggestion) => {
    // Implementation for applying a suggestion
    console.log('Applying suggestion:', suggestion);
  }, []);

  return {
    suggestions,
    loading,
    getSuggestions,
    applySuggestion
  };
}; 