import { createSelector, createSlice, PayloadAction } from '@reduxjs/toolkit';
import { RootState } from '../../../store/types';
import {
  AnalysisFilters,
  AnalysisResult,
  AnalysisState,
  AnalysisStatus,
  AnalysisType,
} from '../types';

const initialFilters: AnalysisFilters = {
  type: Object.values(AnalysisType),
  status: Object.values(AnalysisStatus),
  dateRange: {
    start: '',
    end: '',
  },
};

const initialState: AnalysisState = {
  results: null,
  loading: false,
  error: null,
  selectedId: null,
  filters: initialFilters,
};

export const analysisSlice = createSlice({
  name: 'analysis',
  initialState,
  reducers: {
    setAnalysisLoading: (
      state: AnalysisState,
      action: PayloadAction<boolean>
    ) => {
      state.loading = action.payload;
    },
    setAnalysisError: (
      state: AnalysisState,
      action: PayloadAction<Error | null>
    ) => {
      state.error = action.payload;
    },
    setAnalysisResults: (
      state: AnalysisState,
      action: PayloadAction<AnalysisResult>
    ) => {
      state.results = action.payload;
    },
    setSelectedAnalysisId: (
      state: AnalysisState,
      action: PayloadAction<string | null>
    ) => {
      state.selectedId = action.payload;
    },
    setAnalysisFilters: (
      state: AnalysisState,
      action: PayloadAction<Partial<AnalysisFilters>>
    ) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    resetAnalysisFilters: (state: AnalysisState) => {
      state.filters = initialFilters;
    },
    clearAnalysisState: () => initialState,
  },
});

// Actions
export const analysisActions = analysisSlice.actions;

// Selectors
const selectAnalysisState = (state: RootState) => state.analysis;

export const analysisSelectors = {
  selectResults: createSelector(
    selectAnalysisState,
    (state: AnalysisState) => state.results
  ),
  selectIsAnalysisLoading: createSelector(
    selectAnalysisState,
    (state: AnalysisState) => state.loading
  ),
  selectAnalysisError: createSelector(
    selectAnalysisState,
    (state: AnalysisState) => state.error
  ),
  selectSelectedAnalysisId: createSelector(
    selectAnalysisState,
    (state: AnalysisState) => state.selectedId
  ),
  selectAnalysisFilters: createSelector(
    selectAnalysisState,
    (state: AnalysisState) => state.filters
  ),
};

// Reducer
export default analysisSlice.reducer;
