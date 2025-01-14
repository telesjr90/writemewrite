import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import React from 'react';
import { vi } from 'vitest';
import { FileUpload } from '../FileUpload';

describe('FileUpload', () => {
  const mockOnUpload = vi.fn();
  const mockOnError = vi.fn();
  const defaultProps = {
    onUpload: mockOnUpload,
    onError: mockOnError,
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders correctly', () => {
    render(<FileUpload {...defaultProps} />);
    expect(screen.getByTestId('file-upload')).toBeInTheDocument();
    expect(screen.getByTestId('file-input')).toBeInTheDocument();
    expect(screen.getByText(/drag & drop files here/i)).toBeInTheDocument();
  });

  it('shows allowed types when provided', () => {
    const allowedTypes = ['.txt', '.doc'];
    render(<FileUpload {...defaultProps} allowedTypes={allowedTypes} />);
    expect(screen.getByText(/allowed types:/i)).toBeInTheDocument();
    expect(screen.getByText(allowedTypes.join(', '), { exact: false })).toBeInTheDocument();
  });

  it('handles file upload correctly', async () => {
    render(<FileUpload {...defaultProps} />);

    const file = new File(['test content'], 'test.txt', { type: 'text/plain' });
    const input = screen.getByTestId('file-input');

    fireEvent.change(input, { target: { files: [file] } });

    await waitFor(() => {
      expect(mockOnUpload).toHaveBeenCalledWith([file]);
    });
  });

  it('validates file size', async () => {
    const maxSize = 5;
    render(<FileUpload {...defaultProps} maxSize={maxSize} />);

    const file = new File(['test'.repeat(maxSize + 1)], 'test.txt', { type: 'text/plain' });
    const input = screen.getByTestId('file-input');

    fireEvent.change(input, { target: { files: [file] } });

    await waitFor(() => {
      expect(mockOnError).toHaveBeenCalledWith(expect.stringContaining('size exceeds limit'));
      expect(mockOnUpload).not.toHaveBeenCalled();
    });
  });

  it('validates file type', async () => {
    const allowedTypes = ['.txt'];
    render(<FileUpload {...defaultProps} allowedTypes={allowedTypes} />);

    const file = new File(['test content'], 'test.doc', { type: 'application/msword' });
    const input = screen.getByTestId('file-input');

    fireEvent.change(input, { target: { files: [file] } });

    await waitFor(() => {
      expect(mockOnError).toHaveBeenCalledWith(expect.stringContaining('Allowed file types'));
      expect(mockOnUpload).not.toHaveBeenCalled();
    });
  });

  it('validates multiple files', async () => {
    render(<FileUpload {...defaultProps} multiple={false} />);

    const files = [
      new File(['test1'], 'test1.txt', { type: 'text/plain' }),
      new File(['test2'], 'test2.txt', { type: 'text/plain' }),
    ];
    const input = screen.getByTestId('file-input');

    fireEvent.change(input, { target: { files } });

    await waitFor(() => {
      expect(mockOnError).toHaveBeenCalledWith('Only one file can be uploaded at a time');
      expect(mockOnUpload).not.toHaveBeenCalled();
    });
  });

  it('validates max files limit', async () => {
    const maxFiles = 2;
    render(<FileUpload {...defaultProps} multiple={true} maxFiles={maxFiles} />);

    const files = [
      new File(['test1'], 'test1.txt', { type: 'text/plain' }),
      new File(['test2'], 'test2.txt', { type: 'text/plain' }),
      new File(['test3'], 'test3.txt', { type: 'text/plain' }),
    ];
    const input = screen.getByTestId('file-input');

    fireEvent.change(input, { target: { files } });

    await waitFor(() => {
      expect(mockOnError).toHaveBeenCalledWith(`Maximum ${maxFiles} files allowed`);
      expect(mockOnUpload).not.toHaveBeenCalled();
    });
  });

  it('handles upload errors', async () => {
    const mockErrorUpload = vi.fn().mockRejectedValue(new Error('Upload failed'));
    render(<FileUpload onUpload={mockErrorUpload} onError={mockOnError} />);

    const file = new File(['test content'], 'test.txt', { type: 'text/plain' });
    const input = screen.getByTestId('file-input');

    fireEvent.change(input, { target: { files: [file] } });

    await waitFor(() => {
      expect(mockOnError).toHaveBeenCalledWith('Upload failed');
    });
  });
});
