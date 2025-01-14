import '@testing-library/jest-dom';
import { fireEvent, render, screen } from '@testing-library/react';
import { NewProjectModal } from '../NewProjectModal';

describe('NewProjectModal', () => {
  const mockOnClose = jest.fn();
  const mockOnSubmit = jest.fn();
  const defaultProps = {
    isOpen: true,
    onClose: mockOnClose,
    onSubmit: mockOnSubmit,
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders nothing when isOpen is false', () => {
    const { container } = render(
      <NewProjectModal {...defaultProps} isOpen={false} />
    );
    expect(container.firstChild).toBeNull();
  });

  it('renders the modal when isOpen is true', () => {
    render(<NewProjectModal {...defaultProps} />);
    expect(screen.getByText('Create New Project')).toBeInTheDocument();
  });

  it('calls onClose when clicking the close button', () => {
    render(<NewProjectModal {...defaultProps} />);
    const closeButton = screen.getByLabelText('Close');
    fireEvent.click(closeButton);
    expect(mockOnClose).toHaveBeenCalled();
  });

  it('calls onClose when clicking the cancel button', () => {
    render(<NewProjectModal {...defaultProps} />);
    const cancelButton = screen.getByText('Cancel');
    fireEvent.click(cancelButton);
    expect(mockOnClose).toHaveBeenCalled();
  });

  it('submits form data correctly', () => {
    render(<NewProjectModal {...defaultProps} />);

    // Fill in form fields
    const titleInput = screen.getByLabelText('Project Title');
    const typeSelect = screen.getByLabelText('Project Type');
    const genreInput = screen.getByLabelText('Genre');
    const synopsisInput = screen.getByLabelText('Synopsis');
    const audienceInput = screen.getByLabelText('Target Audience');

    fireEvent.change(titleInput, { target: { value: 'Test Project' } });
    fireEvent.change(typeSelect, { target: { value: 'novel' } });
    fireEvent.change(genreInput, { target: { value: 'Science Fiction' } });
    fireEvent.change(synopsisInput, { target: { value: 'Test synopsis' } });
    fireEvent.change(audienceInput, { target: { value: 'Young Adult' } });

    // Submit the form
    const submitButton = screen.getByText('Create Project');
    fireEvent.click(submitButton);

    // Check if onSubmit was called with correct data
    expect(mockOnSubmit).toHaveBeenCalledWith({
      title: 'Test Project',
      type: 'novel',
      genre: 'Science Fiction',
      synopsis: 'Test synopsis',
      targetAudience: 'Young Adult',
      exportPreferences: {
        format: 'pdf',
        includeMetadata: true,
      },
    });
  });

  it('validates required fields', () => {
    render(<NewProjectModal {...defaultProps} />);

    // Try to submit without filling required fields
    const submitButton = screen.getByText('Create Project');
    fireEvent.click(submitButton);

    // Check if form validation prevents submission
    expect(mockOnSubmit).not.toHaveBeenCalled();
  });

  it('updates export preferences correctly', () => {
    render(<NewProjectModal {...defaultProps} />);

    // Change export format
    const formatSelect = screen.getByLabelText('Export Preferences');
    fireEvent.change(formatSelect, { target: { value: 'epub' } });

    // Toggle metadata checkbox
    const metadataCheckbox = screen.getByLabelText(
      'Include metadata in export'
    );
    fireEvent.click(metadataCheckbox);

    // Fill required field (title) and submit
    const titleInput = screen.getByLabelText('Project Title');
    fireEvent.change(titleInput, { target: { value: 'Test Project' } });

    const submitButton = screen.getByText('Create Project');
    fireEvent.click(submitButton);

    // Verify export preferences in submitted data
    expect(mockOnSubmit).toHaveBeenCalledWith(
      expect.objectContaining({
        exportPreferences: {
          format: 'epub',
          includeMetadata: false,
        },
      })
    );
  });
});
