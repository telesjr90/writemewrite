import React from 'react';
import { render, screen, fireEvent } from '../../types/test-utils';
import CollaborativeWorkspace from './CollaborativeWorkspace';
import { database } from '../../firebaseConfig';

// Mock Firebase
jest.mock('../../firebaseConfig', () => ({
  database: {
    ref: jest.fn().mockReturnThis(),
    on: jest.fn((event, callback) => {
      if (event === 'value') {
        callback({
          val: () => ({
            '1': { text: 'Existing Idea 1' },
            '2': { text: 'Existing Idea 2' },
          }),
        });
      }
    }),
    push: jest.fn(),
  },
}));

describe('CollaborativeWorkspace', () => {
  it('renders the Collaborative Workspace component', () => {
    render(<CollaborativeWorkspace />);
    
    expect(screen.getByText('Collaborative Workspace')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Add a new idea...')).toBeInTheDocument();
    expect(screen.getByText('Add Idea')).toBeInTheDocument();
  });

  it('adds a new idea', () => {
    render(<CollaborativeWorkspace />);
    
    const input = screen.getByPlaceholderText('Add a new idea...');
    const button = screen.getByText('Add Idea');

    fireEvent.change(input, { target: { value: 'New Idea' } });
    fireEvent.click(button);

    expect(database.ref).toHaveBeenCalledWith('ideas'); // Check if ref was called
    expect(database.ref().push).toHaveBeenCalledWith(expect.objectContaining({
      text: 'New Idea',
      createdAt: expect.any(Number),
    })); // Check if push was called with the correct data
  });

  it('displays existing ideas', () => {
    render(<CollaborativeWorkspace />);
    
    expect(screen.getByText('Existing Idea 1')).toBeInTheDocument();
    expect(screen.getByText('Existing Idea 2')).toBeInTheDocument();
  });

  it('displays a notification when a new idea is added', () => {
    render(<CollaborativeWorkspace />);
    
    // Simulate adding a new idea
    const newIdea = { text: 'Another New Idea' };
    database.ref().push.mockImplementationOnce((idea) => {
      // Simulate the child_added event
      const ideasRef = database.ref('ideas');
      ideasRef.on('child_added', (snapshot) => {
        snapshot.val = () => newIdea; // Mock the new idea
      });
    });

    const input = screen.getByPlaceholderText('Add a new idea...');
    const button = screen.getByText('Add Idea');

    fireEvent.change(input, { target: { value: 'Another New Idea' } });
    fireEvent.click(button);

    expect(screen.getByText('A new idea has been added!')).toBeInTheDocument();
  });
}); 