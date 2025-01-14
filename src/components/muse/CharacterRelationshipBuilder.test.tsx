import React from 'react';
import { render, screen, fireEvent } from '../../types/test-utils';
import CharacterRelationshipBuilder from './CharacterRelationshipBuilder';

describe('CharacterRelationshipBuilder', () => {
  it('renders the Character Relationship Builder component', () => {
    render(<CharacterRelationshipBuilder />);
    
    expect(screen.getByText('Character Relationship Builder')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Character Name')).toBeInTheDocument();
    expect(screen.getByText('Add Character')).toBeInTheDocument();
    expect(screen.getByText('Add Relationship')).toBeInTheDocument();
  });

  it('adds a new character', () => {
    render(<CharacterRelationshipBuilder />);
    
    fireEvent.change(screen.getByPlaceholderText('Character Name'), { target: { value: 'Character 1' } });
    fireEvent.click(screen.getByText('Add Character'));

    expect(screen.getByText('Character 1')).toBeInTheDocument(); // Check if the character is displayed
  });

  it('adds a new relationship', () => {
    render(<CharacterRelationshipBuilder />);
    
    fireEvent.change(screen.getByPlaceholderText('Character Name'), { target: { value: 'Character 1' } });
    fireEvent.click(screen.getByText('Add Character'));

    fireEvent.change(screen.getByPlaceholderText('Relationship Type'), { target: { value: 'Friend' } });
    fireEvent.change(screen.getByRole('combobox'), { target: { value: '1' } }); // Assuming the first character has ID '1'
    fireEvent.click(screen.getByText('Add Relationship'));

    expect(screen.getByText('Friend')).toBeInTheDocument(); // Check if the relationship is displayed
  });
}); 