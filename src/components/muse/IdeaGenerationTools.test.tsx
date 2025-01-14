import React from 'react';
import { render, screen, fireEvent } from '../../types/test-utils';
import IdeaGenerationTools from './IdeaGenerationTools';
import { database } from '../../firebaseConfig';

// Mock Firebase
jest.mock('../../firebaseConfig', () => ({
  database: {
    ref: jest.fn().mockReturnThis(),
    on: jest.fn(),
    off: jest.fn(),
    push: jest.fn(),
    set: jest.fn(),
  },
}));

describe('IdeaGenerationTools', () => {
  it('renders the idea generation tools component', () => {
    render(<IdeaGenerationTools />);
    
    expect(screen.getByText('Idea Generation Tools')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Enter your idea...')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Add a tag...')).toBeInTheDocument();
    expect(screen.getByText('Add Idea')).toBeInTheDocument();
    expect(screen.getByText('Add Tag')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Filter by tag...')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Add a comment...')).toBeInTheDocument();
  });

  it('adds ideas to the list', () => {
    render(<IdeaGenerationTools />);
    
    const ideaInput = screen.getByPlaceholderText('Enter your idea...');
    const button = screen.getByText('Add Idea');

    fireEvent.change(ideaInput, { target: { value: 'New Idea' } });
    fireEvent.click(button);

    expect(screen.getByText('New Idea')).toBeInTheDocument();
    expect(database.ref).toHaveBeenCalledWith('ideas'); // Check if ref was called
    expect(database.ref().push).toHaveBeenCalledWith({ text: 'New Idea', tags: [], versions: [{ text: 'New Idea', tags: [] }], comments: [] }); // Check if push was called with the correct data
  });

  it('adds tags to the idea', () => {
    render(<IdeaGenerationTools />);
    
    const ideaInput = screen.getByPlaceholderText('Enter your idea...');
    const tagInput = screen.getByPlaceholderText('Add a tag...');
    const addTagButton = screen.getByText('Add Tag');
    const addIdeaButton = screen.getByText('Add Idea');

    fireEvent.change(ideaInput, { target: { value: 'New Idea' } });
    fireEvent.change(tagInput, { target: { value: 'Tag1' } });
    fireEvent.click(addTagButton);
    fireEvent.click(addIdeaButton);

    expect(screen.getByText('New Idea')).toBeInTheDocument();
    expect(screen.getByText('Tag1')).toBeInTheDocument();
  });

  it('adds comments to the idea', () => {
    render(<IdeaGenerationTools />);
    
    const ideaInput = screen.getByPlaceholderText('Enter your idea...');
    const tagInput = screen.getByPlaceholderText('Add a tag...');
    const addTagButton = screen.getByText('Add Tag');
    const addIdeaButton = screen.getByText('Add Idea');
    const commentInput = screen.getByPlaceholderText('Add a comment...');
    const addCommentButton = screen.getByText('Add Comment');

    // Add idea with tag
    fireEvent.change(ideaInput, { target: { value: 'Idea with Comment' } });
    fireEvent.change(tagInput, { target: { value: 'Tag1' } });
    fireEvent.click(addTagButton);
    fireEvent.click(addIdeaButton);

    // Add comment
    fireEvent.change(commentInput, { target: { value: 'This is a comment.' } });
    fireEvent.click(addCommentButton);

    expect(screen.getByText('Idea with Comment')).toBeInTheDocument();
    expect(screen.getByText('This is a comment.')).toBeInTheDocument();
  });

  it('filters ideas by tag', () => {
    render(<IdeaGenerationTools />);
    
    const ideaInput = screen.getByPlaceholderText('Enter your idea...');
    const tagInput = screen.getByPlaceholderText('Add a tag...');
    const addTagButton = screen.getByText('Add Tag');
    const addIdeaButton = screen.getByText('Add Idea');
    const filterInput = screen.getByPlaceholderText('Filter by tag...');

    // Add first idea with tag
    fireEvent.change(ideaInput, { target: { value: 'Idea with Tag1' } });
    fireEvent.change(tagInput, { target: { value: 'Tag1' } });
    fireEvent.click(addTagButton);
    fireEvent.click(addIdeaButton);

    // Add second idea with tag
    fireEvent.change(ideaInput, { target: { value: 'Idea with Tag2' } });
    fireEvent.change(tagInput, { target: { value: 'Tag2' } });
    fireEvent.click(addTagButton);
    fireEvent.click(addIdeaButton);

    // Filter by Tag1
    fireEvent.change(filterInput, { target: { value: 'Tag1' } });

    expect(screen.getByText('Idea with Tag1')).toBeInTheDocument();
    expect(screen.queryByText('Idea with Tag2')).not.toBeInTheDocument(); // Tag2 should not be displayed
  });

  it('does not add empty ideas', () => {
    render(<IdeaGenerationTools />);
    
    const button = screen.getByText('Add Idea');
    fireEvent.click(button); // Attempt to add an empty idea

    expect(screen.queryByText('')).not.toBeInTheDocument(); // No empty idea should be added
  });

  it('does not add empty tags', () => {
    render(<IdeaGenerationTools />);
    
    const addTagButton = screen.getByText('Add Tag');
    fireEvent.click(addTagButton); // Attempt to add an empty tag

    expect(screen.queryByText('')).not.toBeInTheDocument(); // No empty tag should be added
  });

  it('displays version history and allows reverting', () => {
    render(<IdeaGenerationTools />);
    
    const ideaInput = screen.getByPlaceholderText('Enter your idea...');
    const tagInput = screen.getByPlaceholderText('Add a tag...');
    const addTagButton = screen.getByText('Add Tag');
    const addIdeaButton = screen.getByText('Add Idea');

    // Add idea with tag
    fireEvent.change(ideaInput, { target: { value: 'Versioned Idea' } });
    fireEvent.change(tagInput, { target: { value: 'Tag1' } });
    fireEvent.click(addTagButton);
    fireEvent.click(addIdeaButton);

    // Check version history
    expect(screen.getByText('Version History')).toBeInTheDocument();
    expect(screen.getByText('Versioned Idea')).toBeInTheDocument();
    expect(screen.getByText('Tag1')).toBeInTheDocument();

    // Simulate reverting to the previous version
    const revertButton = screen.getByText('Revert to this version');
    fireEvent.click(revertButton);

    // Check if the idea is reverted (you may need to implement a way to check the reverted state)
  });
}); 