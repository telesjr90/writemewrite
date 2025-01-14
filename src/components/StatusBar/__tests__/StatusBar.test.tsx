import { render, screen } from '@testing-library/react';
import { StatusBar } from '../StatusBar';

describe('StatusBar', () => {
  const mockProps = {
    wordCount: 100,
    targetWordCount: 500,
    savingStatus: 'saved' as const,
    analysisStatus: 'complete' as const,
  };

  it('renders word count and progress', () => {
    render(<StatusBar {...mockProps} />);
    expect(screen.getByText('Words: 100 / 500')).toBeInTheDocument();
  });

  it('shows correct saving status', () => {
    render(<StatusBar {...mockProps} />);
    expect(screen.getByText('All changes saved')).toBeInTheDocument();
  });

  it('shows correct analysis status', () => {
    render(<StatusBar {...mockProps} />);
    expect(screen.getByText('Analysis complete')).toBeInTheDocument();
  });

  it('calculates progress percentage correctly', () => {
    render(<StatusBar {...mockProps} />);
    const progressBar = screen.getByRole('progressbar');
    expect(progressBar).toHaveAttribute('aria-valuenow', '20'); // 100/500 = 20%
  });

  it('handles saving in progress state', () => {
    render(<StatusBar {...mockProps} savingStatus="saving" />);
    expect(screen.getByText('Saving...')).toBeInTheDocument();
  });

  it('handles saving error state', () => {
    render(<StatusBar {...mockProps} savingStatus="error" />);
    expect(screen.getByText('Error saving')).toBeInTheDocument();
  });

  it('handles analysis in progress state', () => {
    render(<StatusBar {...mockProps} analysisStatus="analyzing" />);
    expect(screen.getByText('Analyzing...')).toBeInTheDocument();
  });

  it('caps progress at 100%', () => {
    render(<StatusBar {...mockProps} wordCount={600} targetWordCount={500} />);
    const progressBar = screen.getByRole('progressbar');
    expect(progressBar).toHaveAttribute('aria-valuenow', '100');
  });
});
