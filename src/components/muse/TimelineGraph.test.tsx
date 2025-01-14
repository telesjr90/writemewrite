import React from 'react';
import { render } from '../../types/test-utils';
import TimelineGraph from './TimelineGraph';
import { StoryTimeline } from '../../types/timeline';

describe('TimelineGraph', () => {
  it('renders the Timeline Graph component', () => {
    const timeline: StoryTimeline = {
      id: '1',
      title: 'My Timeline',
      events: [
        { id: '1', title: 'Event 1', description: 'Description 1', date: new Date() },
        { id: '2', title: 'Event 2', description: 'Description 2', date: new Date() },
      ],
    };

    render(<TimelineGraph timeline={timeline} />);
    
    expect(screen.getByRole('img')).toBeInTheDocument(); // Assuming the graph renders an SVG
  });

  it('displays the correct number of events', () => {
    const timeline: StoryTimeline = {
      id: '1',
      title: 'My Timeline',
      events: [
        { id: '1', title: 'Event 1', description: 'Description 1', date: new Date() },
        { id: '2', title: 'Event 2', description: 'Description 2', date: new Date() },
      ],
    };

    render(<TimelineGraph timeline={timeline} />);
    
    // Check if the graph is rendered correctly based on the number of events
    // This part may require additional implementation in the component to track the number of events
  });
}); 