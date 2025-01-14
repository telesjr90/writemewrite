import { useCallback, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { analysisService } from '../services';
import { analysisActions, analysisSelectors } from '../store/analysisSlice';
import { AnalysisFilters, AnalysisResult } from '../types';

export interface UseAnalysisResult {
  results: AnalysisResult | null;
  loading: boolean;
  error: Error | null;
  selectedId: string | null;
  filters: AnalysisFilters;
  setSelectedId: (id: string | null) => void;
  setFilters: (filters: Partial<AnalysisFilters>) => void;
  resetFilters: () => void;
  runAnalysis: (id: string) => Promise<void>;
  clearResults: () => void;
}

export const useAnalysis = (): UseAnalysisResult => {
  const dispatch = useDispatch();
  const results = useSelector(analysisSelectors.selectResults);
  const loading = useSelector(analysisSelectors.selectLoading);
  const error = useSelector(analysisSelectors.selectError);
  const selectedId = useSelector(analysisSelectors.selectSelectedId);
  const filters = useSelector(analysisSelectors.selectFilters);

  const setSelectedId = useCallback(
    (id: string | null) => {
      dispatch(analysisActions.setSelectedId(id));
    },
    [dispatch]
  );

  const setFilters = useCallback(
    (newFilters: Partial<AnalysisFilters>) => {
      dispatch(analysisActions.setFilters(newFilters));
    },
    [dispatch]
  );

  const resetFilters = useCallback(() => {
    dispatch(analysisActions.resetFilters());
  }, [dispatch]);

  const runAnalysis = useCallback(
    async (id: string) => {
      dispatch(analysisActions.setLoading(true));
      dispatch(analysisActions.setError(null));

      try {
        const result = await analysisService.analyze(id);
        dispatch(analysisActions.setResults(result));
      } catch (err) {
        const error =
          err instanceof Error ? err : new Error('Failed to run analysis');
        dispatch(analysisActions.setError(error));
      } finally {
        dispatch(analysisActions.setLoading(false));
      }
    },
    [dispatch]
  );

  const clearResults = useCallback(() => {
    dispatch(analysisActions.clearState());
  }, [dispatch]);

  // Clean up on unmount
  useEffect(() => {
    return () => {
      clearResults();
    };
  }, [clearResults]);

  return {
    results,
    loading,
    error,
    selectedId,
    filters,
    setSelectedId,
    setFilters,
    resetFilters,
    runAnalysis,
    clearResults,
  };
};
