import React from 'react';
import { render, screen, fireEvent } from '../../types/test-utils';
import GuidedFrameworks from './GuidedFrameworks';
import { storyTemplates } from '../../types/storyTemplates';

describe('GuidedFrameworks', () => {
  it('renders the Guided Frameworks component', () => {
    const mockOnSelectTemplate = jest.fn();
    render(<GuidedFrameworks onSelectTemplate={mockOnSelectTemplate} />);
    
    expect(screen.getByText('Guided Frameworks')).toBeInTheDocument();
    storyTemplates.forEach(template => {
      expect(screen.getByText(template.title)).toBeInTheDocument(); // Check if each template title is rendered
    });
  });

  it('calls onSelectTemplate with the correct template when a button is clicked', () => {
    const mockOnSelectTemplate = jest.fn();
    render(<GuidedFrameworks onSelectTemplate={mockOnSelectTemplate} />);
    
    const button = screen.getByText(storyTemplates[0].title); // Get the first template button
    fireEvent.click(button);

    expect(mockOnSelectTemplate).toHaveBeenCalledWith(storyTemplates[0]); // Check if the correct template is passed to the callback
  });
}); 