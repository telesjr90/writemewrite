import { configureStore } from '@reduxjs/toolkit';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import React from 'react';
import { Provider } from 'react-redux';
import { vi } from 'vitest';
import writingReducer from '../../../store/writing/slice';
import { analyzeText, calculateReadabilityMetrics } from '../../../utils/textAnalysis';
import { WritingModeContainer } from '../WritingModeContainer';

// Mock the analysis utilities
vi.mock('../../../utils/textAnalysis', () => ({
  analyzeText: vi.fn(() => ({
    highlights: [],
    suggestions: [
      {
        id: '1',
        type: 'grammar',
        message: 'Consider revising this sentence',
        start: 0,
        end: 10,
        replacement: 'Better text'
      }
    ]
  })),
  calculateReadabilityMetrics: vi.fn(() => ({
    readabilityScore: 80,
    wordCount: 100,
    sentenceCount: 5,
    averageWordsPerSentence: 20,
    criteria: {
      sentenceComplexity: 75,
      wordVariety: 85,
      styleConsistency: 90,
      grammarAccuracy: 95
    }
  }))
}));

describe('WritingModeContainer Integration', () => {
  const renderWithRedux = (component: React.ReactElement) => {
    const store = configureStore({
      reducer: {
        writing: writingReducer
      }
    });

    return render(
      <Provider store={store}>
        {component}
      </Provider>
    );
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders in write mode by default', () => {
    renderWithRedux(<WritingModeContainer />);

    const writeButton = screen.getByText('Write');
    const editButton = screen.getByText('Edit');
    const notesButton = screen.getByText('Notes');

    expect(writeButton).toHaveClass('active');
    expect(editButton).not.toHaveClass('active');
    expect(notesButton).not.toHaveClass('active');
  });

  it('switches between modes correctly', async () => {
    renderWithRedux(<WritingModeContainer />);

    const editButton = screen.getByText('Edit');
    fireEvent.click(editButton);

    await waitFor(() => {
      expect(editButton).toHaveClass('active');
      expect(screen.getByText('Write')).not.toHaveClass('active');
    });
  });

  it('handles content changes and triggers analysis', async () => {
    renderWithRedux(<WritingModeContainer />);

    const editor = screen.getByRole('textbox');
    fireEvent.change(editor, { target: { value: 'New content' } });

    await waitFor(() => {
      expect(analyzeText).toHaveBeenCalledWith('New content', expect.any(Array));
      expect(calculateReadabilityMetrics).toHaveBeenCalledWith('New content');
    });
  });

  it('displays metrics and suggestions in edit mode', async () => {
    renderWithRedux(<WritingModeContainer />);

    // Switch to edit mode
    fireEvent.click(screen.getByText('Edit'));

    // Add some content
    const editor = screen.getByRole('textbox');
    fireEvent.change(editor, { target: { value: 'Test content' } });

    await waitFor(() => {
      // Check if metrics are displayed
      expect(screen.getByText('80')).toBeInTheDocument(); // Readability score
      expect(screen.getByText('100')).toBeInTheDocument(); // Word count

      // Check if suggestions are displayed
      expect(screen.getByText('Consider revising this sentence')).toBeInTheDocument();
    });
  });

  it('handles file upload correctly', async () => {
    renderWithRedux(<WritingModeContainer />);

    const file = new File(['Test content'], 'test.txt', { type: 'text/plain' });
    const input = screen.getByTestId('file-input');

    Object.defineProperty(input, 'files', {
      value: [file]
    });

    fireEvent.change(input);

    await waitFor(() => {
      expect(analyzeText).toHaveBeenCalledWith('Test content', expect.any(Array));
      expect(calculateReadabilityMetrics).toHaveBeenCalledWith('Test content');
    });
  });

  it('handles file upload errors', async () => {
    renderWithRedux(<WritingModeContainer />);

    const file = new File([''], 'test.txt', { type: 'text/plain' });
    const input = screen.getByTestId('file-input');

    // Mock FileReader to throw an error
    const mockFileReader = {
      readAsText: vi.fn(() => {
        throw new Error('Failed to read file');
      })
    };
    global.FileReader = vi.fn(() => mockFileReader) as any;

    Object.defineProperty(input, 'files', {
      value: [file]
    });

    fireEvent.change(input);

    await waitFor(() => {
      expect(screen.getByText('Failed to read file')).toBeInTheDocument();
    });
  });

  it('applies suggestions correctly', async () => {
    renderWithRedux(<WritingModeContainer />);

    // Switch to edit mode
    fireEvent.click(screen.getByText('Edit'));

    // Add content
    const editor = screen.getByRole('textbox');
    fireEvent.change(editor, { target: { value: 'Original text' } });

    // Wait for suggestions to appear
    await waitFor(() => {
      expect(screen.getByText('Consider revising this sentence')).toBeInTheDocument();
    });

    // Click apply button
    const applyButton = screen.getByText('Apply');
    fireEvent.click(applyButton);

    // Verify the content was updated
    await waitFor(() => {
      expect(editor).toHaveValue('Better text');
    });
  });

  it('dismisses suggestions correctly', async () => {
    renderWithRedux(<WritingModeContainer />);

    // Switch to edit mode
    fireEvent.click(screen.getByText('Edit'));

    // Add content
    const editor = screen.getByRole('textbox');
    fireEvent.change(editor, { target: { value: 'Test content' } });

    // Wait for suggestions to appear
    await waitFor(() => {
      expect(screen.getByText('Consider revising this sentence')).toBeInTheDocument();
    });

    // Click dismiss button
    const dismissButton = screen.getByText('Dismiss');
    fireEvent.click(dismissButton);

    // Verify the suggestion was removed
    await waitFor(() => {
      expect(screen.queryByText('Consider revising this sentence')).not.toBeInTheDocument();
    });
  });
});
