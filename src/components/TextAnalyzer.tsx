import React, { useState, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { analyzeText, setOptions } from '../store/slices/analysisSlice';
import { AppDispatch, RootState } from '../store';
import Button from './common/Button';
import TextArea from './common/TextArea';
import ProgressBar from './common/ProgressBar';
import AnalysisOptions from './AnalysisOptions';

interface Props {
    className?: string;
}

const TextAnalyzer: React.FC<Props> = ({ className }) => {
    const dispatch = useDispatch<AppDispatch>();
    const [text, setText] = useState('');
    const { status, progress, error } = useSelector(
        (state: RootState) => state.analysis
    );

    const handleAnalyze = useCallback(async () => {
        if (text.trim()) {
            await dispatch(analyzeText(text));
        }
    }, [dispatch, text]);

    const handleTextChange = useCallback((
        event: React.ChangeEvent<HTMLTextAreaElement>
    ) => {
        setText(event.target.value);
    }, []);

    const handleOptionsChange = useCallback((newOptions: any) => {
        dispatch(setOptions(newOptions));
    }, [dispatch]);

    return (
        <div className={className}>
            <div className="mb-4">
                <TextArea
                    value={text}
                    onChange={handleTextChange}
                    placeholder="Enter text to analyze..."
                    className="w-full h-40"
                    disabled={status === 'loading'}
                />
            </div>

            <div className="flex items-center space-x-4 mb-4">
                <Button
                    onClick={handleAnalyze}
                    disabled={!text.trim() || status === 'loading'}
                    className="primary"
                >
                    {status === 'loading' ? 'Analyzing...' : 'Analyze Text'}
                </Button>

                <AnalysisOptions onChange={handleOptionsChange} />
            </div>

            {status === 'loading' && (
                <ProgressBar
                    progress={progress}
                    className="mb-4"
                />
            )}

            {error && (
                <div className="text-red-500 mb-4">
                    Error: {error}
                </div>
            )}
        </div>
    );
};

export default TextAnalyzer; 