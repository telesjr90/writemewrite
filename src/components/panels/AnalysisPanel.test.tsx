import { fireEvent, render, screen } from '@testing-library/react';
import React from 'react';
import { AnalysisPanel } from './AnalysisPanel';

describe('AnalysisPanel', () => {
  const defaultProps = {
    isOpen: true,
    onClose: jest.fn(),
    content: 'Test content',
    metrics: {
      readability: 75,
      engagement: 80,
      clarity: 85,
      coherence: 90
    }
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders correctly when open', () => {
    render(<AnalysisPanel {...defaultProps} />);

    expect(screen.getByText('Analysis')).toBeInTheDocument();
    expect(screen.getByText('Overview')).toBeInTheDocument();
    expect(screen.getByText('Story')).toBeInTheDocument();
    expect(screen.getByText('Connections')).toBeInTheDocument();
    expect(screen.getByText('Style')).toBeInTheDocument();
  });

  it('does not show content when closed', () => {
    render(<AnalysisPanel {...defaultProps} isOpen={false} />);

    const panel = screen.getByText('Analysis').closest('div');
    expect(panel).not.toHaveClass('open');
  });

  it('calls onClose when close button is clicked', () => {
    render(<AnalysisPanel {...defaultProps} />);

    const closeButton = screen.getByLabelText('Close analysis panel');
    fireEvent.click(closeButton);

    expect(defaultProps.onClose).toHaveBeenCalledTimes(1);
  });

  it('switches tabs when clicking on different tabs', () => {
    render(<AnalysisPanel {...defaultProps} />);

    // Initially shows Overview tab
    expect(screen.getByText('Key Metrics')).toBeInTheDocument();

    // Click Story tab
    fireEvent.click(screen.getByText('Story'));
    expect(screen.getByText('Story Structure')).toBeInTheDocument();

    // Click Connections tab
    fireEvent.click(screen.getByText('Connections'));
    expect(screen.getByText('Character Relationships')).toBeInTheDocument();

    // Click Style tab
    fireEvent.click(screen.getByText('Style'));
    expect(screen.getByText('Writing Style')).toBeInTheDocument();
  });

  it('displays loading state correctly', () => {
    render(<AnalysisPanel {...defaultProps} loading={true} />);

    expect(screen.getByText('Analyzing content...')).toBeInTheDocument();
  });

  it('displays metrics correctly', () => {
    render(<AnalysisPanel {...defaultProps} />);

    expect(screen.getByText('Readability')).toBeInTheDocument();
    expect(screen.getByText('75')).toBeInTheDocument();
    expect(screen.getByText('Engagement')).toBeInTheDocument();
    expect(screen.getByText('80')).toBeInTheDocument();
    expect(screen.getByText('Clarity')).toBeInTheDocument();
    expect(screen.getByText('85')).toBeInTheDocument();
    expect(screen.getByText('Coherence')).toBeInTheDocument();
    expect(screen.getByText('90')).toBeInTheDocument();
  });

  it('handles missing metrics gracefully', () => {
    const { metrics, ...propsWithoutMetrics } = defaultProps;
    render(<AnalysisPanel {...propsWithoutMetrics} />);

    expect(screen.getByText('Readability')).toBeInTheDocument();
    expect(screen.getByText('0')).toBeInTheDocument();
  });

  it('updates analysis when content changes', () => {
    const { rerender } = render(<AnalysisPanel {...defaultProps} />);

    // Initial render shows metrics
    expect(screen.getByText('75')).toBeInTheDocument();

    // Update content and metrics
    rerender(
      <AnalysisPanel
        {...defaultProps}
        content="New content"
        metrics={{
          readability: 95,
          engagement: 85,
          clarity: 75,
          coherence: 80
        }}
      />
    );

    expect(screen.getByText('95')).toBeInTheDocument();
  });
});
