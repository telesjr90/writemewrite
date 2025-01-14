import React from 'react';
import { render, screen } from '@testing-library/react';
import { StepsProgress } from '../StepsProgress';

const mockSteps = [
  { label: 'Step 1', status: 'completed' as const },
  { label: 'Step 2', status: 'current' as const },
  { label: 'Step 3', status: 'upcoming' as const },
];

describe('StepsProgress', () => {
  it('renders all steps', () => {
    render(<StepsProgress steps={mockSteps} />);
    mockSteps.forEach(step => {
      expect(screen.getByText(step.label)).toBeInTheDocument();
    });
  });

  it('renders in horizontal orientation by default', () => {
    const { container } = render(<StepsProgress steps={mockSteps} />);
    const wrapper = container.firstChild as HTMLElement;
    expect(wrapper.querySelector('.flex.space-x-4')).toBeInTheDocument();
  });

  it('renders in vertical orientation when specified', () => {
    const { container } = render(<StepsProgress steps={mockSteps} orientation="vertical" />);
    const wrapper = container.firstChild as HTMLElement;
    expect(wrapper.querySelector('.flex.flex-col.space-y-4')).toBeInTheDocument();
  });

  it('displays step descriptions when provided', () => {
    const stepsWithDesc = [
      { ...mockSteps[0], description: 'First step description' },
      { ...mockSteps[1], description: 'Second step description' },
      { ...mockSteps[2], description: 'Third step description' },
    ];

    render(<StepsProgress steps={stepsWithDesc} />);
    stepsWithDesc.forEach(step => {
      if (step.description) {
        expect(screen.getByText(step.description)).toBeInTheDocument();
      }
    });
  });

  it('applies correct styles based on step status', () => {
    const { container } = render(<StepsProgress steps={mockSteps} />);
    
    // Completed step should have check icon
    expect(container.querySelector('svg')).toBeInTheDocument();
    
    // Current step should have indigo text
    const currentStep = screen.getByText('Step 2');
    expect(currentStep).toHaveClass('text-indigo-600');
    
    // Upcoming step should have gray text
    const upcomingStep = screen.getByText('Step 3');
    expect(upcomingStep.parentElement).toHaveClass('text-gray-900');
  });

  it('applies custom class name', () => {
    const { container } = render(<StepsProgress steps={mockSteps} className="custom-class" />);
    const wrapper = container.firstChild as HTMLElement;
    expect(wrapper).toHaveClass('custom-class');
  });
}); 