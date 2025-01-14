import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { TextAnalysisResult } from '../../types/text-analysis';

export interface AnalysisState {
    textAnalysis: TextAnalysisResult | null;
    textAnalysisStatus: 'idle' | 'loading' | 'success' | 'error';
    textAnalysisError: string | null;
}

const initialState: AnalysisState = {
    textAnalysis: null,
    textAnalysisStatus: 'idle',
    textAnalysisError: null
};

const analysisSlice = createSlice({
    name: 'analysis',
    initialState,
    reducers: {
        setTextAnalysis: (state, action: PayloadAction<TextAnalysisResult>) => {
            state.textAnalysis = action.payload;
        },
        setTextAnalysisStatus: (state, action: PayloadAction<AnalysisState['textAnalysisStatus']>) => {
            state.textAnalysisStatus = action.payload;
        },
        setTextAnalysisError: (state, action: PayloadAction<string>) => {
            state.textAnalysisError = action.payload;
        },
        resetTextAnalysis: (state) => {
            state.textAnalysis = null;
            state.textAnalysisStatus = 'idle';
            state.textAnalysisError = null;
        }
    }
});

export const {
    setTextAnalysis,
    setTextAnalysisStatus,
    setTextAnalysisError,
    resetTextAnalysis
} = analysisSlice.actions;

export default analysisSlice.reducer; 