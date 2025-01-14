import React from 'react';
import { render, screen, fireEvent } from '../../types/test-utils';
import InspirationalResources from './InspirationalResources';

describe('InspirationalResources', () => {
  it('renders the inspirational resources component', () => {
    render(<InspirationalResources />);
    
    expect(screen.getByText('Inspirational Resources')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Resource Title')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Resource Description')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Resource Link')).toBeInTheDocument();
    expect(screen.getByText('Add Resource')).toBeInTheDocument();
  });

  it('adds resources to the list', () => {
    render(<InspirationalResources />);
    
    const titleInput = screen.getByPlaceholderText('Resource Title');
    const descriptionInput = screen.getByPlaceholderText('Resource Description');
    const linkInput = screen.getByPlaceholderText('Resource Link');
    const button = screen.getByText('Add Resource');

    fireEvent.change(titleInput, { target: { value: 'Inspiration 1' } });
    fireEvent.change(descriptionInput, { target: { value: 'Description for Inspiration 1' } });
    fireEvent.change(linkInput, { target: { value: 'https://example.com/inspiration1' } });
    fireEvent.click(button);

    expect(screen.getByText('Inspiration 1')).toBeInTheDocument();
    expect(screen.getByText('Description for Inspiration 1')).toBeInTheDocument();
    expect(screen.getByText('View Resource')).toHaveAttribute('href', 'https://example.com/inspiration1');
  });

  it('does not add resources with empty title or link', () => {
    render(<InspirationalResources />);
    
    const button = screen.getByText('Add Resource');
    fireEvent.click(button); // Attempt to add an empty resource

    expect(screen.queryByText('Inspiration 1')).not.toBeInTheDocument(); // No resource should be added
  });

  it('handles adding multiple resources', () => {
    render(<InspirationalResources />);
    
    const titleInput = screen.getByPlaceholderText('Resource Title');
    const descriptionInput = screen.getByPlaceholderText('Resource Description');
    const linkInput = screen.getByPlaceholderText('Resource Link');
    const button = screen.getByText('Add Resource');

    // Add first resource
    fireEvent.change(titleInput, { target: { value: 'Inspiration 1' } });
    fireEvent.change(descriptionInput, { target: { value: 'Description for Inspiration 1' } });
    fireEvent.change(linkInput, { target: { value: 'https://example.com/inspiration1' } });
    fireEvent.click(button);

    // Add second resource
    fireEvent.change(titleInput, { target: { value: 'Inspiration 2' } });
    fireEvent.change(descriptionInput, { target: { value: 'Description for Inspiration 2' } });
    fireEvent.change(linkInput, { target: { value: 'https://example.com/inspiration2' } });
    fireEvent.click(button);

    expect(screen.getByText('Inspiration 1')).toBeInTheDocument();
    expect(screen.getByText('Inspiration 2')).toBeInTheDocument();
  });
}); 