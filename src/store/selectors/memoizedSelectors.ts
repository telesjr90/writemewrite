import { createSelector } from '@reduxjs/toolkit';
import { RootState } from '../index';
import { WritingState } from '../writing/slice';
import { AnalysisState } from '../analysis/slice';
import { ConnectionState } from '../connection/slice';
import { logger } from '../../logging/config';
import { performanceMonitor } from '../../performance/monitor';

// Base selectors
const selectWritingState = (state: RootState): WritingState => state.writing;
const selectAnalysisState = (state: RootState): AnalysisState => state.analysis;
const selectConnectionState = (state: RootState): ConnectionState => state.connection;

// Writing selectors with memoization
export const selectWritingContent = createSelector(
  [selectWritingState],
  (writing) => writing.content,
  {
    memoizeOptions: {
      maxSize: 1,
      resultEqualityCheck: (a, b) => a === b
    }
  }
);

export const selectWritingMetrics = createSelector(
  [selectWritingState],
  (writing) => writing.metrics,
  {
    memoizeOptions: {
      maxSize: 1,
      resultEqualityCheck: (a, b) => 
        a.readabilityScore === b.readabilityScore &&
        a.wordCount === b.wordCount &&
        a.sentenceCount === b.sentenceCount
    }
  }
);

// Analysis selectors with memoization
export const selectAnalysisResults = createSelector(
  [selectAnalysisState],
  (analysis) => {
    const measurementId = 'select-analysis-results';
    performanceMonitor.startMeasurement(measurementId);
    
    try {
      return {
        metrics: analysis.metrics,
        suggestions: analysis.suggestions,
        selectedHighlights: analysis.selectedHighlights
      };
    } finally {
      performanceMonitor.endMeasurement(measurementId);
    }
  },
  {
    memoizeOptions: {
      maxSize: 5,
      resultEqualityCheck: (a, b) => 
        a.metrics === b.metrics &&
        a.suggestions === b.suggestions &&
        a.selectedHighlights === b.selectedHighlights
    }
  }
);

// Connection state selectors with memoization
export const selectConnectionStatus = createSelector(
  [selectConnectionState],
  (connection) => ({
    isConnected: connection.isConnected,
    lastError: connection.error,
    retryCount: connection.retryCount
  }),
  {
    memoizeOptions: {
      maxSize: 1
    }
  }
);

// Combined selectors
export const selectWritingWithAnalysis = createSelector(
  [selectWritingContent, selectAnalysisResults],
  (content, analysis) => {
    const measurementId = 'select-writing-with-analysis';
    performanceMonitor.startMeasurement(measurementId);
    
    try {
      logger.debug('Computing writing with analysis', {
        contentLength: content.length,
        suggestionsCount: analysis.suggestions.length
      });
      
      return {
        content,
        analysis: {
          metrics: analysis.metrics,
          suggestions: analysis.suggestions,
          highlights: analysis.selectedHighlights
        }
      };
    } finally {
      performanceMonitor.endMeasurement(measurementId);
    }
  },
  {
    memoizeOptions: {
      maxSize: 3
    }
  }
); 