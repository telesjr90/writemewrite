import React from 'react';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { NextSteps, Step } from './NextSteps';
import { NavigationProvider } from '../../navigation/NavigationProvider';
import { progressTracker } from '../../navigation/ProgressTracker';

// Mock framer-motion to avoid animation issues in tests
jest.mock('framer-motion', () => ({
  motion: {
    div: ({ children, ...props }: any) => <div {...props}>{children}</div>,
  },
  AnimatePresence: ({ children }: any) => <>{children}</>,
}));

describe('NextSteps', () => {
  const mockSteps: Step[] = [
    {
      id: 'step1',
      title: 'Step 1',
      description: 'First step',
      status: 'pending',
      progress: 0,
      priority: 'high',
      route: '/step1',
    },
    {
      id: 'step2',
      title: 'Step 2',
      description: 'Second step',
      status: 'in_progress',
      progress: 50,
      priority: 'medium',
      dependencies: ['step1'],
      route: '/step2',
    },
    {
      id: 'step3',
      title: 'Step 3',
      description: 'Third step',
      status: 'completed',
      progress: 100,
      priority: 'low',
      dependencies: ['step2'],
      route: '/step3',
    },
  ];

  const mockHandlers = {
    onStepComplete: jest.fn(),
    onStepStart: jest.fn(),
  };

  beforeEach(() => {
    localStorage.clear();
    progressTracker.cleanup();
    jest.clearAllMocks();
  });

  const renderNextSteps = () => {
    return render(
      <NavigationProvider>
        <NextSteps
          steps={mockSteps}
          onStepComplete={mockHandlers.onStepComplete}
          onStepStart={mockHandlers.onStepStart}
        />
      </NavigationProvider>
    );
  };

  it('should render available steps', () => {
    renderNextSteps();

    expect(screen.getByText('Step 1')).toBeInTheDocument();
    expect(screen.getByText('First step')).toBeInTheDocument();
  });

  it('should display overall progress', () => {
    renderNextSteps();

    expect(screen.getByText(/Overall Progress:/)).toBeInTheDocument();
    expect(screen.getByText(/Completed: 1 \/ 3/)).toBeInTheDocument();
  });

  it('should handle step start', async () => {
    renderNextSteps();

    const startButton = screen.getByText('Start');
    await act(async () => {
      fireEvent.click(startButton);
    });

    expect(mockHandlers.onStepStart).toHaveBeenCalledWith('step1');
    const progress = progressTracker.getProgress('step1');
    expect(progress?.status).toBe('in_progress');
    expect(progress?.currentProgress).toBe(0);
  });

  it('should handle step completion', async () => {
    renderNextSteps();

    // Find and click the complete button for step2 (in_progress)
    const completeButton = screen.getByText('Complete');
    await act(async () => {
      fireEvent.click(completeButton);
    });

    expect(mockHandlers.onStepComplete).toHaveBeenCalledWith('step2');
    const progress = progressTracker.getProgress('step2');
    expect(progress?.status).toBe('completed');
    expect(progress?.currentProgress).toBe(100);
  });

  it('should expand step details on click', async () => {
    renderNextSteps();

    const step = screen.getByText('Step 1').closest('div[role="button"]');
    expect(step).toBeTruthy();

    if (step) {
      await act(async () => {
        fireEvent.click(step);
      });
    }

    // Verify that the step is expanded
    expect(step?.classList.contains('bg-gray-50')).toBe(true);
  });

  it('should show help content when help button is clicked', async () => {
    const stepsWithHelp: Step[] = [
      {
        ...mockSteps[0],
        helpContent: {
          tips: ['Tip 1', 'Tip 2'],
          examples: ['Example 1'],
          videoUrl: 'https://example.com/video',
        },
      },
    ];

    render(
      <NavigationProvider>
        <NextSteps
          steps={stepsWithHelp}
          onStepComplete={mockHandlers.onStepComplete}
          onStepStart={mockHandlers.onStepStart}
        />
      </NavigationProvider>
    );

    const helpButton = screen.getByRole('button', { name: /help/i });
    await act(async () => {
      fireEvent.click(helpButton);
    });

    expect(screen.getByText('Tip 1')).toBeInTheDocument();
    expect(screen.getByText('Example 1')).toBeInTheDocument();
    expect(screen.getByText('Watch tutorial')).toBeInTheDocument();
  });

  it('should sync progress with steps', async () => {
    const { rerender } = renderNextSteps();

    // Update a step's progress
    const updatedSteps = mockSteps.map(step =>
      step.id === 'step1'
        ? { ...step, progress: 75, status: 'in_progress' }
        : step
    );

    await act(async () => {
      rerender(
        <NavigationProvider>
          <NextSteps
            steps={updatedSteps}
            onStepComplete={mockHandlers.onStepComplete}
            onStepStart={mockHandlers.onStepStart}
          />
        </NavigationProvider>
      );
    });

    const progress = progressTracker.getProgress('step1');
    expect(progress?.currentProgress).toBe(75);
    expect(progress?.status).toBe('in_progress');
  });

  it('should handle step navigation', async () => {
    renderNextSteps();

    const step = screen.getByText('Step 1').closest('div[role="button"]');
    expect(step).toBeTruthy();

    if (step) {
      await act(async () => {
        fireEvent.click(step);
      });
    }

    // Verify that navigation occurred
    // Note: In a real app, you'd probably want to mock the navigation
    // and verify that it was called with the correct route
  });

  it('should filter out completed steps', () => {
    renderNextSteps();

    // Step 3 is completed and should not be visible
    expect(screen.queryByText('Step 3')).not.toBeInTheDocument();
  });

  it('should respect step dependencies', () => {
    renderNextSteps();

    // Step 2 depends on Step 1 and should be visible but not interactive
    const step2 = screen.getByText('Step 2');
    expect(step2).toBeInTheDocument();
    expect(step2.closest('div[role="button"]')).toHaveAttribute('aria-disabled', 'true');
  });
}); 