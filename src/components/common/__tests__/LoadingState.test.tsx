import { render, screen } from '@testing-library/react';
import { axe } from 'jest-axe';
import { AccessibilityManager } from '../../../accessibility/AccessibilityManager';
import { LoadingState } from '../LoadingState';

jest.mock('../../../accessibility/AccessibilityManager', () => ({
  AccessibilityManager: {
    getInstance: jest.fn(() => ({
      announce: jest.fn(),
    })),
  },
}));

describe('LoadingState', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should render with default props', () => {
    render(<LoadingState />);
    expect(screen.getByRole('status')).toBeInTheDocument();
    expect(screen.getByText('Loading...')).toBeInTheDocument();
  });

  it('should render with custom message', () => {
    const message = 'Custom loading message';
    render(<LoadingState message={message} />);
    expect(screen.getByText(message)).toBeInTheDocument();
  });

  it('should render progress bar when progress is provided', () => {
    render(<LoadingState progress={50} />);
    const progressBar = screen.getByRole('progressbar');
    expect(progressBar).toBeInTheDocument();
    expect(progressBar).toHaveAttribute('aria-valuenow', '50');
  });

  it('should announce loading state to screen readers', () => {
    const message = 'Loading data';
    render(<LoadingState message={message} />);
    expect(AccessibilityManager.getInstance().announce).toHaveBeenCalledWith(
      message,
      'polite'
    );
  });

  it('should announce progress updates to screen readers', () => {
    const message = 'Processing';
    const progress = 75;
    render(<LoadingState message={message} progress={progress} />);
    expect(AccessibilityManager.getInstance().announce).toHaveBeenCalledWith(
      `${message} ${progress}% complete`,
      'polite'
    );
  });

  it('should use custom aria-label when provided', () => {
    const ariaLabel = 'Custom loading state';
    render(<LoadingState ariaLabel={ariaLabel} />);
    expect(screen.getByRole('status')).toHaveAttribute('aria-label', ariaLabel);
  });

  it('should have no accessibility violations', async () => {
    const { container } = render(<LoadingState progress={50} />);
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('should hide loading icon from screen readers', () => {
    render(<LoadingState />);
    const loader = screen.getByRole('status').querySelector('.animate-spin');
    expect(loader).toHaveAttribute('aria-hidden', 'true');
  });

  it('should update announcements when progress changes', () => {
    const { rerender } = render(<LoadingState progress={25} />);
    expect(AccessibilityManager.getInstance().announce).toHaveBeenCalledWith(
      'Loading... 25% complete',
      'polite'
    );

    rerender(<LoadingState progress={50} />);
    expect(AccessibilityManager.getInstance().announce).toHaveBeenCalledWith(
      'Loading... 50% complete',
      'polite'
    );
  });
});
