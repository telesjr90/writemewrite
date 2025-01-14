import { useMemo, useState } from 'react';
import {
  Motif,
  Symbol,
  Theme,
  ThemeAnalysisResult,
  ThemeOccurrence,
} from '../types';

interface UseThemeAnalysisResult {
  selectedTheme: Theme | null;
  setSelectedTheme: (theme: Theme | null) => void;
  selectedMotif: Motif | null;
  setSelectedMotif: (motif: Motif | null) => void;
  selectedSymbol: Symbol | null;
  setSelectedSymbol: (symbol: Symbol | null) => void;
  themeOccurrences: ThemeOccurrence[];
  themeDistribution: { name: string; value: number }[];
  motifFrequency: { name: string; count: number }[];
  symbolContexts: { symbol: string; contexts: string[] }[];
}

export const useThemeAnalysis = (
  data: ThemeAnalysisResult
): UseThemeAnalysisResult => {
  const [selectedTheme, setSelectedTheme] = useState<Theme | null>(null);
  const [selectedMotif, setSelectedMotif] = useState<Motif | null>(null);
  const [selectedSymbol, setSelectedSymbol] = useState<Symbol | null>(null);

  // Get occurrences for selected theme
  const themeOccurrences = useMemo(() => {
    if (!selectedTheme) return [];
    return selectedTheme.occurrences.sort((a, b) => a.chapter - b.chapter);
  }, [selectedTheme]);

  // Calculate theme distribution
  const themeDistribution = useMemo(() => {
    return data.themes.map(theme => ({
      name: theme.name,
      value: theme.occurrences.reduce((sum, occ) => sum + occ.strength, 0),
    }));
  }, [data.themes]);

  // Calculate motif frequency
  const motifFrequency = useMemo(() => {
    return data.motifs
      .map(motif => ({
        name: motif.name,
        count: motif.occurrences,
      }))
      .sort((a, b) => b.count - a.count);
  }, [data.motifs]);

  // Get symbol contexts
  const symbolContexts = useMemo(() => {
    return data.symbolism.map(symbol => ({
      symbol: symbol.name,
      contexts: symbol.contexts,
    }));
  }, [data.symbolism]);

  return {
    selectedTheme,
    setSelectedTheme,
    selectedMotif,
    setSelectedMotif,
    selectedSymbol,
    setSelectedSymbol,
    themeOccurrences,
    themeDistribution,
    motifFrequency,
    symbolContexts,
  };
};
