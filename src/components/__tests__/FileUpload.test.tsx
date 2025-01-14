import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import React from 'react';
import { FileUpload } from '../FileUpload';

describe('FileUpload', () => {
  const mockOnUpload = jest.fn();
  const defaultProps = {
    onUpload: mockOnUpload,
    label: 'Upload files',
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders with accessibility attributes', () => {
    render(<FileUpload {...defaultProps} />);

    const uploadArea = screen.getByRole('button', { name: defaultProps.label });
    expect(uploadArea).toHaveAttribute('tabIndex', '0');

    const input = screen.getByTestId('file-input');
    expect(input).toHaveAttribute('aria-label', defaultProps.label);
  });

  it('handles keyboard interaction', async () => {
    render(<FileUpload {...defaultProps} />);

    const uploadArea = screen.getByRole('button', { name: defaultProps.label });
    const input = screen.getByTestId('file-input') as HTMLInputElement;

    // Simulate Enter key press
    fireEvent.keyPress(uploadArea, { key: 'Enter', code: 'Enter' });
    expect(document.activeElement).toBe(uploadArea);

    // Simulate Space key press
    fireEvent.keyPress(uploadArea, { key: ' ', code: 'Space' });
    expect(document.activeElement).toBe(uploadArea);
  });

  it('displays error message for invalid file size', async () => {
    const maxSize = 1024; // 1KB
    render(<FileUpload {...defaultProps} maxSize={maxSize} />);

    const file = new File(['test'.repeat(1000)], 'test.txt', { type: 'text/plain' });
    const input = screen.getByTestId('file-input');

    fireEvent.change(input, { target: { files: [file] } });

    const errorMessage = await screen.findByRole('alert');
    expect(errorMessage).toHaveTextContent('File size exceeds 1MB limit');
  });

  it('displays error message for invalid file type', async () => {
    const allowedTypes = ['.txt'];
    render(<FileUpload {...defaultProps} allowedTypes={allowedTypes} />);

    const file = new File(['test'], 'test.pdf', { type: 'application/pdf' });
    const input = screen.getByTestId('file-input');

    fireEvent.change(input, { target: { files: [file] } });

    const errorMessage = await screen.findByRole('alert');
    expect(errorMessage).toHaveTextContent('Invalid file type. Allowed types: .txt');
  });

  it('handles successful file upload', async () => {
    render(<FileUpload {...defaultProps} />);

    const file = new File(['test'], 'test.txt', { type: 'text/plain' });
    const input = screen.getByTestId('file-input');

    fireEvent.change(input, { target: { files: [file] } });

    await waitFor(() => {
      expect(mockOnUpload).toHaveBeenCalledWith([file]);
    });
  });

  it('handles drag and drop', async () => {
    render(<FileUpload {...defaultProps} />);

    const uploadArea = screen.getByTestId('file-upload');
    const file = new File(['test'], 'test.txt', { type: 'text/plain' });

    fireEvent.dragEnter(uploadArea, {
      dataTransfer: { files: [file] }
    });

    expect(uploadArea).toHaveClass('dragging');

    fireEvent.drop(uploadArea, {
      dataTransfer: { files: [file] }
    });

    await waitFor(() => {
      expect(mockOnUpload).toHaveBeenCalledWith([file]);
    });
  });

  it('prevents multiple files when multiple is false', async () => {
    render(<FileUpload {...defaultProps} multiple={false} />);

    const uploadArea = screen.getByTestId('file-upload');
    const files = [
      new File(['test1'], 'test1.txt', { type: 'text/plain' }),
      new File(['test2'], 'test2.txt', { type: 'text/plain' })
    ];

    fireEvent.drop(uploadArea, {
      dataTransfer: { files }
    });

    const errorMessage = await screen.findByRole('alert');
    expect(errorMessage).toHaveTextContent('Only one file can be uploaded at a time');
    expect(mockOnUpload).not.toHaveBeenCalled();
  });
});
