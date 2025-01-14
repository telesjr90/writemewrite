import React from 'react';
import { render, screen, fireEvent } from '../../types/test-utils';
import CharacterArcEditor from './CharacterArcEditor';
import { database } from '../../firebaseConfig';

// Mock Firebase
jest.mock('../../firebaseConfig', () => ({
  database: {
    ref: jest.fn().mockReturnThis(),
    push: jest.fn(),
  },
}));

describe('CharacterArcEditor', () => {
  it('renders the Character Arc Editor component', () => {
    render(<CharacterArcEditor />);
    
    expect(screen.getByText('Character Arc Editor')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Character ID')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Arc Description')).toBeInTheDocument();
    expect(screen.getByText('Add Character Arc')).toBeInTheDocument();
  });

  it('adds a character arc', () => {
    render(<CharacterArcEditor />);
    
    fireEvent.change(screen.getByPlaceholderText('Character ID'), { target: { value: 'char-1' } });
    fireEvent.change(screen.getByPlaceholderText('Arc Description'), { target: { value: 'Character arc description' } });
    fireEvent.click(screen.getByText('Add Character Arc'));

    expect(database.ref).toHaveBeenCalledWith('characterArcs'); // Check if ref was called
    expect(database.ref().push).toHaveBeenCalledWith(expect.objectContaining({
      characterId: 'char-1',
      description: 'Character arc description',
      progression: [],
      connections: [],
    })); // Check if push was called with the correct data
  });

  it('resets fields after adding a character arc', () => {
    render(<CharacterArcEditor />);
    
    fireEvent.change(screen.getByPlaceholderText('Character ID'), { target: { value: 'char-1' } });
    fireEvent.change(screen.getByPlaceholderText('Arc Description'), { target: { value: 'Character arc description' } });
    fireEvent.click(screen.getByText('Add Character Arc'));

    expect(screen.getByPlaceholderText('Character ID').value).toBe('');
    expect(screen.getByPlaceholderText('Arc Description').value).toBe('');
  });
}); 