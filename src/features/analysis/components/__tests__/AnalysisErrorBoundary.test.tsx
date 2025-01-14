import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { metrics } from '../../../../infrastructure/observability/monitoring';
import { AnalysisErrorBoundary } from '../AnalysisErrorBoundary';

vi.mock('../../../../infrastructure/observability/monitoring');
vi.mock('@novo/elements', () => ({
  Button: ({
    children,
    onClick,
  }: {
    children: React.ReactNode;
    onClick?: () => void;
  }) => <button onClick={onClick}>{children}</button>,
}));

const ThrowError = ({ message }: { message: string }) => {
  throw new Error(message);
};

describe('AnalysisErrorBoundary', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render children when no error occurs', () => {
    const { getByText } = render(
      <AnalysisErrorBoundary>
        <div>Analysis Content</div>
      </AnalysisErrorBoundary>
    );

    expect(getByText('Analysis Content')).toBeInTheDocument();
  });

  it('should render error UI when error occurs', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});

    render(
      <AnalysisErrorBoundary>
        <ThrowError message="Analysis Failed" />
      </AnalysisErrorBoundary>
    );

    expect(screen.getByText('Analysis Error')).toBeInTheDocument();
    expect(screen.getByText('Analysis Failed')).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Retry Analysis' })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Reload Page' })
    ).toBeInTheDocument();

    spy.mockRestore();
  });

  it('should record metric when error occurs', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});

    render(
      <AnalysisErrorBoundary>
        <ThrowError message="Analysis Failed" />
      </AnalysisErrorBoundary>
    );

    expect(metrics.recordMetric).toHaveBeenCalledWith('analysis_error', 1, {
      error: 'Error',
      message: 'Analysis Failed',
    });

    spy.mockRestore();
  });

  it('should call onRetry when retry button is clicked', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const onRetry = vi.fn();

    render(
      <AnalysisErrorBoundary onRetry={onRetry}>
        <ThrowError message="Analysis Failed" />
      </AnalysisErrorBoundary>
    );

    fireEvent.click(screen.getByRole('button', { name: 'Retry Analysis' }));
    expect(onRetry).toHaveBeenCalled();

    spy.mockRestore();
  });

  it('should reload page when reload button is clicked', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const reloadSpy = vi
      .spyOn(window.location, 'reload')
      .mockImplementation(() => {});

    render(
      <AnalysisErrorBoundary>
        <ThrowError message="Analysis Failed" />
      </AnalysisErrorBoundary>
    );

    fireEvent.click(screen.getByRole('button', { name: 'Reload Page' }));
    expect(reloadSpy).toHaveBeenCalled();

    spy.mockRestore();
    reloadSpy.mockRestore();
  });

  it('should show default error message when no error message is provided', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});

    render(
      <AnalysisErrorBoundary>
        <ThrowError message="" />
      </AnalysisErrorBoundary>
    );

    expect(
      screen.getByText('An error occurred while analyzing your text.')
    ).toBeInTheDocument();

    spy.mockRestore();
  });

  it('should reset error boundary when onRetry changes', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const onRetry = vi.fn();

    const { rerender } = render(
      <AnalysisErrorBoundary onRetry={onRetry}>
        <ThrowError message="Analysis Failed" />
      </AnalysisErrorBoundary>
    );

    expect(screen.getByText('Analysis Error')).toBeInTheDocument();

    rerender(
      <AnalysisErrorBoundary onRetry={() => {}}>
        <div>Analysis Content</div>
      </AnalysisErrorBoundary>
    );

    expect(screen.getByText('Analysis Content')).toBeInTheDocument();

    spy.mockRestore();
  });
});
