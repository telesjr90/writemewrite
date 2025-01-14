import { fireEvent, render, screen } from '@testing-library/react';
import React from 'react';
import { TextEditor } from './TextEditor';

// Mock Monaco Editor
jest.mock('@monaco-editor/react', () => ({
  Editor: ({ value, onChange, onMount }: any) => {
    // Simulate editor instance
    const editor = {
      focus: jest.fn(),
      getValue: () => value,
      setValue: (newValue: string) => onChange?.(newValue)
    };

    // Call onMount with mocked editor
    React.useEffect(() => {
      if (onMount) {
        onMount(editor);
      }
    }, [onMount]);

    return (
      <div data-testid="monaco-editor">
        <textarea
          value={value}
          onChange={e => onChange?.(e.target.value)}
          data-testid="editor-textarea"
        />
      </div>
    );
  }
}));

// Mock theme hook
jest.mock('../../hooks/useTheme', () => ({
  useTheme: () => ({ theme: 'light' })
}));

describe('TextEditor', () => {
  const defaultProps = {
    content: 'Initial content',
    onChange: jest.fn(),
    wordCount: 100,
    readingTime: 5
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders with initial content', () => {
    render(<TextEditor {...defaultProps} />);

    const textarea = screen.getByTestId('editor-textarea');
    expect(textarea).toHaveValue('Initial content');
  });

  it('calls onChange when content changes', () => {
    render(<TextEditor {...defaultProps} />);

    const textarea = screen.getByTestId('editor-textarea');
    fireEvent.change(textarea, { target: { value: 'New content' } });

    expect(defaultProps.onChange).toHaveBeenCalledWith('New content');
  });

  it('displays word count and reading time', () => {
    render(<TextEditor {...defaultProps} />);

    expect(screen.getByText('100 words')).toBeInTheDocument();
    expect(screen.getByText('5 min read')).toBeInTheDocument();
  });

  it('shows analyzing overlay when isAnalyzing is true', () => {
    render(<TextEditor {...defaultProps} isAnalyzing />);

    expect(screen.getByText('Analyzing content...')).toBeInTheDocument();
  });

  it('toggles focus mode when focus mode button is clicked', () => {
    render(<TextEditor {...defaultProps} />);

    const focusModeButton = screen.getByLabelText('Enter focus mode');
    fireEvent.click(focusModeButton);

    expect(screen.getByLabelText('Exit focus mode')).toBeInTheDocument();
    expect(screen.getByTestId('monaco-editor').closest('div')).toHaveClass('focusMode');
  });

  it('shows save status', () => {
    jest.useFakeTimers();
    render(<TextEditor {...defaultProps} />);

    const textarea = screen.getByTestId('editor-textarea');
    fireEvent.change(textarea, { target: { value: 'New content' } });

    expect(screen.getByText('Saving...')).toBeInTheDocument();

    jest.advanceTimersByTime(1000);
    expect(screen.getByText(/Last saved:/)).toBeInTheDocument();

    jest.useRealTimers();
  });

  it('applies editor configuration', () => {
    const config = {
      fontSize: 18,
      lineNumbers: false,
      wordWrap: 'off' as const
    };

    render(<TextEditor {...defaultProps} config={config} />);

    const editor = screen.getByTestId('monaco-editor');
    expect(editor).toBeInTheDocument();
  });
});
