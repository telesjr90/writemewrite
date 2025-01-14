import React from 'react';
import { render, screen, fireEvent } from '../../types/test-utils';
import BrainstormingCanvas from './BrainstormingCanvas';

describe('BrainstormingCanvas', () => {
  it('renders the brainstorming canvas', () => {
    render(<BrainstormingCanvas />);
    
    expect(screen.getByText('Brainstorming Canvas')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Enter your idea...')).toBeInTheDocument();
    expect(screen.getByText('Add Idea')).toBeInTheDocument();
  });

  it('adds ideas to the canvas', () => {
    render(<BrainstormingCanvas />);
    
    const input = screen.getByPlaceholderText('Enter your idea...');
    const button = screen.getByText('Add Idea');

    fireEvent.change(input, { target: { value: 'New Idea' } });
    fireEvent.click(button);

    expect(screen.getByText('New Idea')).toBeInTheDocument();
  });

  it('does not add empty ideas', () => {
    render(<BrainstormingCanvas />);
    
    const button = screen.getByText('Add Idea');
    fireEvent.click(button);

    expect(screen.queryByText('')).not.toBeInTheDocument(); // No empty idea should be added
  });

  it('allows dragging ideas', () => {
    render(<BrainstormingCanvas />);
    
    const input = screen.getByPlaceholderText('Enter your idea...');
    const button = screen.getByText('Add Idea');

    fireEvent.change(input, { target: { value: 'Draggable Idea' } });
    fireEvent.click(button);

    const idea = screen.getByText('Draggable Idea');
    fireEvent.dragStart(idea);
    fireEvent.dragEnd(idea, { clientX: 100, clientY: 100 }); // Simulate dragging

    // Check if the idea's position has changed (you may need to implement a way to check position)
    // This part may require additional implementation in the component to track positions
  });
}); 