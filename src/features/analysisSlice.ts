import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { APIService } from '../services/apiService';
import type { AnalysisState, AnalysisResult } from '../types/analysis';

const initialState: AnalysisState = {
  result: null,
  loading: false,
  error: null,
};

export const performAnalysis = createAsyncThunk<
  AnalysisResult,
  void,
  { rejectValue: string }
>('analysis/perform', async (_, { rejectWithValue }) => {
  try {
    const api = await APIService.getInstance();
    const result = await api.dramaticaAnalysis({});
    return result;
  } catch (error) {
    return rejectWithValue(error instanceof Error ? error.message : 'Analysis failed');
  }
});

const analysisSlice = createSlice({
  name: 'analysis',
  initialState,
  reducers: {
    resetAnalysis: (state) => {
      state.result = null;
      state.loading = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(performAnalysis.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(performAnalysis.fulfilled, (state, action) => {
        state.loading = false;
        state.result = action.payload;
        state.error = null;
      })
      .addCase(performAnalysis.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Analysis failed';
      });
  },
});

export const { resetAnalysis } = analysisSlice.actions;
export default analysisSlice.reducer; 