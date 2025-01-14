import React from 'react';
import { render, screen, fireEvent } from '../../types/test-utils';
import CustomNarrativeFrameworkBuilder from './CustomNarrativeFrameworkBuilder';

describe('CustomNarrativeFrameworkBuilder', () => {
  it('renders the Custom Narrative Framework Builder component', () => {
    render(<CustomNarrativeFrameworkBuilder />);
    
    expect(screen.getByText('Custom Narrative Framework Builder')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Framework Name')).toBeInTheDocument();
    expect(screen.getByText('Add Framework')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Element Title')).toBeInTheDocument();
    expect(screen.getByText('Add Element')).toBeInTheDocument();
  });

  it('adds a new framework', () => {
    render(<CustomNarrativeFrameworkBuilder />);
    
    fireEvent.change(screen.getByPlaceholderText('Framework Name'), { target: { value: 'Framework 1' } });
    fireEvent.click(screen.getByText('Add Framework'));

    expect(screen.getByText('Framework 1')).toBeInTheDocument(); // Check if the framework is displayed
  });

  it('adds a new element to a framework', () => {
    render(<CustomNarrativeFrameworkBuilder />);
    
    fireEvent.change(screen.getByPlaceholderText('Framework Name'), { target: { value: 'Framework 1' } });
    fireEvent.click(screen.getByText('Add Framework'));

    fireEvent.change(screen.getByPlaceholderText('Element Title'), { target: { value: 'Element 1' } });
    fireEvent.change(screen.getByPlaceholderText('Element Description'), { target: { value: 'Description of Element 1' } });
    fireEvent.click(screen.getByText('Add Element'));

    expect(screen.getByText('Element 1: Description of Element 1')).toBeInTheDocument(); // Check if the element is displayed
  });
}); 