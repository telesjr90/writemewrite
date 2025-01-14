import React from 'react';
import { render, screen } from '../../types/test-utils';
import FeedbackDisplay from './FeedbackDisplay';

describe('FeedbackDisplay', () => {
  it('renders the FeedbackDisplay component', () => {
    const feedbackMessages = ['Feedback 1', 'Feedback 2'];
    render(<FeedbackDisplay feedback={feedbackMessages} />);
    
    expect(screen.getByText('Feedback')).toBeInTheDocument();
    feedbackMessages.forEach(message => {
      expect(screen.getByText(message)).toBeInTheDocument(); // Check if each feedback message is rendered
    });
  });
}); 