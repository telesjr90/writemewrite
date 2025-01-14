import React, { useCallback, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../store';
import { analyzeText, setOptions } from '../store/slices/analysisSlice';
import type { AnalysisOption } from '../types/analysis';
import { AnalysisOptions } from './AnalysisOptions';
import { Button } from './design-system/Button';
import { Card } from './design-system/Card';
import { Form } from './design-system/Form';
import { Progress } from './design-system/Progress';
import { Snackbar } from './design-system/Snackbar';
import { TextField } from './design-system/TextField';

interface TextAnalyzerProps {
  className?: string;
  onAnalysisComplete?: (result: any) => void;
}

export const TextAnalyzer: React.FC<TextAnalyzerProps> = React.memo(({
  className,
  onAnalysisComplete
}) => {
  const dispatch = useDispatch<AppDispatch>();
  const [text, setText] = useState('');
  const [showError, setShowError] = useState(false);

  const { status, progress, error } = useSelector(
    (state: RootState) => state.analysis
  );

  const isLoading = status === 'loading';
  const hasText = text.trim().length > 0;

  const handleAnalyze = useCallback(async () => {
    if (!hasText) return;

    try {
      const result = await dispatch(analyzeText(text));
      onAnalysisComplete?.(result);
    } catch (err) {
      setShowError(true);
    }
  }, [dispatch, text, hasText, onAnalysisComplete]);

  const handleTextChange = useCallback((
    event: React.ChangeEvent<HTMLTextAreaElement>
  ) => {
    setText(event.target.value);
  }, []);

  const handleOptionsChange = useCallback((newOptions: AnalysisOption) => {
    dispatch(setOptions(newOptions));
  }, [dispatch]);

  const handleCloseError = useCallback(() => {
    setShowError(false);
  }, []);

  return (
    <Card className={className}>
      <Form onSubmit={(e) => {
        e.preventDefault();
        handleAnalyze();
      }}>
        <div className="space-y-4 p-4">
          <TextField
            multiline
            rows={6}
            value={text}
            onChange={handleTextChange}
            placeholder="Enter text to analyze..."
            disabled={isLoading}
            fullWidth
            aria-label="Text to analyze"
            error={error ? true : undefined}
            helperText={error}
          />

          <div className="flex items-center justify-between gap-4">
            <Button
              type="submit"
              variant="contained"
              disabled={!hasText || isLoading}
              aria-busy={isLoading}
              onClick={handleAnalyze}
            >
              {isLoading ? 'Analyzing...' : 'Analyze Text'}
            </Button>

            <AnalysisOptions
              onChange={handleOptionsChange}
              disabled={isLoading}
            />
          </div>

          {isLoading && (
            <div role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress}>
              <Progress
                variant="determinate"
                value={progress}
                className="w-full"
              />
              <div className="text-sm text-gray-500 mt-1 text-center">
                Analyzing... {progress}%
              </div>
            </div>
          )}

          <Snackbar
            open={showError}
            onClose={handleCloseError}
            message={error || 'An error occurred during analysis'}
            severity="error"
            autoHideDuration={6000}
          />
        </div>
      </Form>
    </Card>
  );
});

TextAnalyzer.displayName = 'TextAnalyzer';
