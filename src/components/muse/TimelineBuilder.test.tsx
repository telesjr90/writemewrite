import React from 'react';
import { render, screen, fireEvent } from '../../types/test-utils';
import TimelineBuilder from './TimelineBuilder';
import { database } from '../../firebaseConfig';

// Mock Firebase
jest.mock('../../firebaseConfig', () => ({
  database: {
    ref: jest.fn().mockReturnThis(),
    push: jest.fn(),
  },
}));

describe('TimelineBuilder', () => {
  it('renders the Timeline Builder component', () => {
    render(<TimelineBuilder />);
    
    expect(screen.getByText('Timeline Builder')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Timeline Title')).toBeInTheDocument();
    expect(screen.getByText('Add Event')).toBeInTheDocument();
    expect(screen.getByText('Save Timeline')).toBeInTheDocument();
  });

  it('adds a new event', () => {
    render(<TimelineBuilder />);
    
    fireEvent.change(screen.getByPlaceholderText('Timeline Title'), { target: { value: 'My Timeline' } });
    fireEvent.click(screen.getByText('Add Event'));

    expect(screen.getByPlaceholderText('Event Title')).toBeInTheDocument(); // Check if event title input is present
  });

  it('saves the timeline', () => {
    render(<TimelineBuilder />);
    
    fireEvent.change(screen.getByPlaceholderText('Timeline Title'), { target: { value: 'My Timeline' } });
    fireEvent.click(screen.getByText('Add Event'));
    
    const eventTitleInput = screen.getByPlaceholderText('Event Title');
    fireEvent.change(eventTitleInput, { target: { value: 'Event 1' } });
    fireEvent.click(screen.getByText('Save Timeline'));

    expect(database.ref).toHaveBeenCalledWith('storyTimelines'); // Check if ref was called
    expect(database.ref().push).toHaveBeenCalledWith(expect.objectContaining({
      title: 'My Timeline',
      events: expect.any(Array),
    })); // Check if push was called with the correct data
  });

  it('updates event title correctly', () => {
    render(<TimelineBuilder />);
    
    fireEvent.change(screen.getByPlaceholderText('Timeline Title'), { target: { value: 'My Timeline' } });
    fireEvent.click(screen.getByText('Add Event'));
    
    const eventTitleInput = screen.getByPlaceholderText('Event Title');
    fireEvent.change(eventTitleInput, { target: { value: 'Event 1' } });

    expect(eventTitleInput.value).toBe('Event 1'); // Check if the event title input updates correctly
  });
}); 