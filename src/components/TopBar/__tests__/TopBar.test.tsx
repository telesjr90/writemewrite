import { fireEvent, render, screen } from '@testing-library/react';
import { AnalysisService } from '../../../services/AnalysisService';
import { TopBar } from '../TopBar';

jest.mock('../../../services/AnalysisService');

describe('TopBar', () => {
  const mockProps = {
    projectTitle: 'Test Project',
    onSave: jest.fn(),
    onSettings: jest.fn(),
    onMenuToggle: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders with project title', () => {
    render(<TopBar {...mockProps} />);
    expect(screen.getByText('Test Project')).toBeInTheDocument();
  });

  it('shows initial analysis status as ready', () => {
    render(<TopBar {...mockProps} />);
    expect(screen.getByText('Ready for analysis')).toBeInTheDocument();
  });

  it('handles save button click', () => {
    render(<TopBar {...mockProps} />);
    fireEvent.click(screen.getByText('Save'));
    expect(mockProps.onSave).toHaveBeenCalled();
  });

  it('handles settings button click', () => {
    render(<TopBar {...mockProps} />);
    fireEvent.click(screen.getByLabelText('settings'));
    expect(mockProps.onSettings).toHaveBeenCalled();
  });

  it('handles menu toggle', () => {
    render(<TopBar {...mockProps} />);
    fireEvent.click(screen.getByLabelText('menu'));
    expect(mockProps.onMenuToggle).toHaveBeenCalled();
  });

  it('updates analysis status based on service', () => {
    const mockAnalysisService = AnalysisService.getInstance();
    const mockSubscribe = jest.fn();
    (mockAnalysisService.subscribe as jest.Mock).mockImplementation(
      mockSubscribe
    );

    render(<TopBar {...mockProps} />);
    expect(mockSubscribe).toHaveBeenCalled();
  });

  it('handles save errors gracefully', async () => {
    const consoleSpy = jest.spyOn(console, 'error').mockImplementation();
    const mockError = new Error('Save failed');
    const errorProps = {
      ...mockProps,
      onSave: jest.fn().mockRejectedValue(mockError),
    };

    render(<TopBar {...errorProps} />);
    await fireEvent.click(screen.getByText('Save'));

    expect(consoleSpy).toHaveBeenCalledWith('Save failed:', mockError);
    consoleSpy.mockRestore();
  });
});

describe('TopBar accessibility', () => {
  it('has correct ARIA labels', () => {
    render(<TopBar {...mockProps} />);

    expect(screen.getByRole('banner')).toHaveAttribute(
      'aria-label',
      'Application toolbar'
    );
    expect(screen.getByRole('toolbar')).toHaveAttribute(
      'aria-label',
      'Document actions'
    );
  });

  it('has keyboard accessible buttons', () => {
    render(<TopBar {...mockProps} />);

    const menuButton = screen.getByLabelText('Toggle navigation menu');
    const saveButton = screen.getByLabelText('Save document');
    const settingsButton = screen.getByLabelText('Open settings');

    menuButton.focus();
    fireEvent.keyDown(menuButton, { key: 'Enter' });
    expect(mockProps.onMenuToggle).toHaveBeenCalled();

    saveButton.focus();
    fireEvent.keyDown(saveButton, { key: 'Enter' });
    expect(mockProps.onSave).toHaveBeenCalled();

    settingsButton.focus();
    fireEvent.keyDown(settingsButton, { key: 'Enter' });
    expect(mockProps.onSettings).toHaveBeenCalled();
  });
});
