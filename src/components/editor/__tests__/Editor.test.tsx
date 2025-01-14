import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { Editor } from '../Editor';

describe('Editor', () => {
  const mockOnChange = jest.fn();
  const mockOnSave = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders with initial content', () => {
    const initialContent = 'Test content';
    render(
      <Editor
        initialContent={initialContent}
        onChange={mockOnChange}
        onSave={mockOnSave}
      />
    );

    const textarea = screen.getByRole('textbox');
    expect(textarea).toHaveValue(initialContent);
  });

  it('calls onChange when content changes', () => {
    render(<Editor onChange={mockOnChange} onSave={mockOnSave} />);
    const textarea = screen.getByRole('textbox');

    fireEvent.change(textarea, { target: { value: 'New content' } });
    expect(mockOnChange).toHaveBeenCalledWith('New content');
  });

  it('calls onSave when Ctrl+S is pressed', async () => {
    render(<Editor onChange={mockOnChange} onSave={mockOnSave} />);
    const textarea = screen.getByRole('textbox');

    fireEvent.keyDown(textarea, {
      key: 's',
      ctrlKey: true,
    });

    await waitFor(() => {
      expect(mockOnSave).toHaveBeenCalled();
    });
  });

  it('updates font size when using font controls', () => {
    render(<Editor onChange={mockOnChange} onSave={mockOnSave} />);

    const increaseFontButton = screen.getByTitle('Increase Font Size (Ctrl++)');
    const textarea = screen.getByRole('textbox');
    const initialFontSize = window.getComputedStyle(textarea).fontSize;

    fireEvent.click(increaseFontButton);

    const newFontSize = window.getComputedStyle(textarea).fontSize;
    expect(newFontSize).not.toBe(initialFontSize);
  });

  it('toggles focus mode', () => {
    render(<Editor onChange={mockOnChange} onSave={mockOnSave} />);

    const focusModeButton = screen.getByText('Focus Mode');
    fireEvent.click(focusModeButton);

    expect(screen.getByText('Exit Focus Mode')).toBeInTheDocument();
  });

  it('shows auto-save indicator', async () => {
    const mockSave = jest.fn().mockImplementation(() => Promise.resolve());
    render(
      <Editor
        onChange={mockOnChange}
        onSave={mockSave}
        initialContent="Test content"
      />
    );

    const textarea = screen.getByRole('textbox');
    fireEvent.change(textarea, { target: { value: 'New content' } });

    await waitFor(() => {
      expect(screen.getByText(/saving\.\.\./i)).toBeInTheDocument();
    });
  });

  it('handles font family changes', () => {
    render(<Editor onChange={mockOnChange} onSave={mockOnSave} />);

    const fontSelect = screen.getByRole('combobox');
    const textarea = screen.getByRole('textbox');
    const initialFont = window.getComputedStyle(textarea).fontFamily;

    fireEvent.change(fontSelect, { target: { value: 'Arial, sans-serif' } });

    const newFont = window.getComputedStyle(textarea).fontFamily;
    expect(newFont).not.toBe(initialFont);
  });

  it('handles line height changes', () => {
    render(<Editor onChange={mockOnChange} onSave={mockOnSave} />);

    const increaseLineHeightButton = screen.getByTitle('Increase Line Height');
    const textarea = screen.getByRole('textbox');
    const initialLineHeight = window.getComputedStyle(textarea).lineHeight;

    fireEvent.click(increaseLineHeightButton);

    const newLineHeight = window.getComputedStyle(textarea).lineHeight;
    expect(newLineHeight).not.toBe(initialLineHeight);
  });
});
