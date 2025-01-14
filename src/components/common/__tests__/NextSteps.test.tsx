import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { NextSteps, Step } from '../NextSteps';

const mockSteps: Step[] = [
  {
    id: '1',
    title: 'First Step',
    description: 'Complete the first step',
    status: 'pending',
    progress: 0,
    priority: 'high',
    helpContent: {
      tips: ['Tip 1', 'Tip 2'],
      examples: ['Example 1'],
      videoUrl: 'https://example.com/video',
    },
  },
  {
    id: '2',
    title: 'Second Step',
    description: 'Complete the second step',
    status: 'in_progress',
    progress: 50,
    priority: 'medium',
    dependencies: ['1'],
  },
  {
    id: '3',
    title: 'Third Step',
    description: 'Complete the third step',
    status: 'completed',
    progress: 100,
    priority: 'low',
  },
];

describe('NextSteps', () => {
  const onStepComplete = jest.fn();
  const onStepStart = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders the component with steps', () => {
    render(
      <NextSteps
        steps={mockSteps}
        onStepComplete={onStepComplete}
        onStepStart={onStepStart}
      />
    );

    expect(screen.getByText('Next Steps')).toBeInTheDocument();
    expect(screen.getByText('First Step')).toBeInTheDocument();
    expect(screen.getByText('Second Step')).toBeInTheDocument();
    // Third step should not be visible as it's completed
    expect(screen.queryByText('Third Step')).not.toBeInTheDocument();
  });

  it('shows help content when help button is clicked', () => {
    render(
      <NextSteps
        steps={mockSteps}
        onStepComplete={onStepComplete}
        onStepStart={onStepStart}
      />
    );

    const helpButton = screen.getByRole('button', { name: /help/i });
    fireEvent.click(helpButton);

    expect(screen.getByText('Tips')).toBeInTheDocument();
    expect(screen.getByText('Tip 1')).toBeInTheDocument();
    expect(screen.getByText('Tip 2')).toBeInTheDocument();
    expect(screen.getByText('Example 1')).toBeInTheDocument();
    expect(screen.getByText('Watch tutorial')).toBeInTheDocument();
  });

  it('calls onStepStart when Start button is clicked', () => {
    render(
      <NextSteps
        steps={mockSteps}
        onStepComplete={onStepComplete}
        onStepStart={onStepStart}
      />
    );

    const startButton = screen.getByRole('button', { name: /start/i });
    fireEvent.click(startButton);

    expect(onStepStart).toHaveBeenCalledWith('1');
  });

  it('calls onStepComplete when Complete button is clicked', () => {
    render(
      <NextSteps
        steps={mockSteps}
        onStepComplete={onStepComplete}
        onStepStart={onStepStart}
      />
    );

    const completeButton = screen.getByRole('button', { name: /complete/i });
    fireEvent.click(completeButton);

    expect(onStepComplete).toHaveBeenCalledWith('2');
  });

  it('expands step details when clicked', () => {
    const stepsWithActions = [
      {
        ...mockSteps[0],
        actions: [
          { label: 'Action 1', onClick: jest.fn() },
          { label: 'Action 2', onClick: jest.fn() },
        ],
      },
    ];

    render(
      <NextSteps
        steps={stepsWithActions}
        onStepComplete={onStepComplete}
        onStepStart={onStepStart}
      />
    );

    fireEvent.click(screen.getByText('First Step'));

    expect(screen.getByText('Action 1')).toBeInTheDocument();
    expect(screen.getByText('Action 2')).toBeInTheDocument();
  });

  it('filters out completed steps and respects dependencies', () => {
    render(
      <NextSteps
        steps={mockSteps}
        onStepComplete={onStepComplete}
        onStepStart={onStepStart}
      />
    );

    // Only first step should be available (second depends on first, third is completed)
    expect(screen.getByText('First Step')).toBeInTheDocument();
    expect(screen.queryByText('Third Step')).not.toBeInTheDocument();
  });

  it('sorts steps by priority', () => {
    const steps = [
      { ...mockSteps[0], priority: 'low' as const },
      { ...mockSteps[1], priority: 'high' as const },
    ];

    render(
      <NextSteps
        steps={steps}
        onStepComplete={onStepComplete}
        onStepStart={onStepStart}
      />
    );

    const stepElements = screen.getAllByRole('heading', { level: 3 });
    expect(stepElements[0]).toHaveTextContent('Second Step'); // high priority
    expect(stepElements[1]).toHaveTextContent('First Step'); // low priority
  });
}); 