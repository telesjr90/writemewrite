import React from 'react';
import { render, screen, fireEvent } from '../../types/test-utils';
import LayeredNarrativeBuilder from './LayeredNarrativeBuilder';
import * as exportUtils from '../../utils/export'; // Import the export functions

jest.mock('../../utils/export'); // Mock the export functions

describe('LayeredNarrativeBuilder', () => {
  it('renders the Layered Narrative Builder component', () => {
    render(<LayeredNarrativeBuilder />);
    
    expect(screen.getByText('Layered Narrative Builder')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Plotline Title')).toBeInTheDocument();
    expect(screen.getByText('Add Plotline')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Theme Title')).toBeInTheDocument();
    expect(screen.getByText('Add Theme')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Character Arc Description')).toBeInTheDocument();
    expect(screen.getByText('Add Character Arc')).toBeInTheDocument();
  });

  it('adds a new plotline', () => {
    render(<LayeredNarrativeBuilder />);
    
    fireEvent.change(screen.getByPlaceholderText('Plotline Title'), { target: { value: 'Plotline 1' } });
    fireEvent.click(screen.getByText('Add Plotline'));

    expect(screen.getByText('Plotline 1')).toBeInTheDocument(); // Check if the plotline is displayed
  });

  it('adds a new theme', () => {
    render(<LayeredNarrativeBuilder />);
    
    fireEvent.change(screen.getByPlaceholderText('Theme Title'), { target: { value: 'Theme 1' } });
    fireEvent.click(screen.getByText('Add Theme'));

    expect(screen.getByText('Theme 1')).toBeInTheDocument(); // Check if the theme is displayed
  });

  it('adds a new character arc', () => {
    render(<LayeredNarrativeBuilder />);
    
    fireEvent.change(screen.getByPlaceholderText('Character Arc Description'), { target: { value: 'Character Arc 1' } });
    fireEvent.click(screen.getByText('Add Character Arc'));

    expect(screen.getByText('Character Arc 1')).toBeInTheDocument(); // Check if the character arc is displayed
  });

  it('analyzes narrative text and displays results', () => {
    render(<LayeredNarrativeBuilder />);
    
    const textarea = screen.getByPlaceholderText('Enter your narrative text here');
    fireEvent.change(textarea, { target: { value: 'Harry Potter went to Hogwarts.' } });
    
    fireEvent.click(screen.getByText('Analyze Narrative'));
    
    expect(screen.getByText('Analysis Results')).toBeInTheDocument();
    expect(screen.getByText('Characters: Harry Potter')).toBeInTheDocument();
    // Add more assertions for themes and plot points as needed
  });

  it('provides feedback on narrative analysis', () => {
    render(<LayeredNarrativeBuilder />);
    
    const textarea = screen.getByPlaceholderText('Enter your narrative text here');
    fireEvent.change(textarea, { target: { value: 'Harry Potter went to Hogwarts.' } });
    
    fireEvent.click(screen.getByText('Analyze Narrative'));
    
    expect(screen.getByText('Feedback')).toBeInTheDocument();
    expect(screen.getByText(/The narrative is coherent/)).toBeInTheDocument(); // Adjust based on actual feedback logic
    // Add more assertions for pacing and logical flow as needed
  });

  it('exports narrative as PDF', () => {
    render(<LayeredNarrativeBuilder />);
    
    const textarea = screen.getByPlaceholderText('Enter your narrative text here');
    fireEvent.change(textarea, { target: { value: 'Sample narrative text.' } });
    
    fireEvent.click(screen.getByText('Export as PDF'));
    
    expect(exportUtils.exportToPDF).toHaveBeenCalledWith('Sample narrative text.');
  });

  it('exports narrative as Word', () => {
    render(<LayeredNarrativeBuilder />);
    
    const textarea = screen.getByPlaceholderText('Enter your narrative text here');
    fireEvent.change(textarea, { target: { value: 'Sample narrative text.' } });
    
    fireEvent.click(screen.getByText('Export as Word'));
    
    expect(exportUtils.exportToWord).toHaveBeenCalledWith('Sample narrative text.');
  });

  it('exports narrative as Plain Text', () => {
    render(<LayeredNarrativeBuilder />);
    
    const textarea = screen.getByPlaceholderText('Enter your narrative text here');
    fireEvent.change(textarea, { target: { value: 'Sample narrative text.' } });
    
    fireEvent.click(screen.getByText('Export as Plain Text'));
    
    expect(exportUtils.exportToPlainText).toHaveBeenCalledWith('Sample narrative text.');
  });

  it('provides contextual feedback based on Dramatica analysis', () => {
    render(<LayeredNarrativeBuilder />);
    
    const textarea = screen.getByPlaceholderText('Enter your narrative text here');
    fireEvent.change(textarea, { target: { value: 'Harry Potter went to Hogwarts. There is a conflict.' } });
    
    fireEvent.click(screen.getByText('Analyze Narrative'));
    
    expect(screen.getByText('Dramatica Feedback')).toBeInTheDocument();
    expect(screen.getByText(/The overall story has a clear conflict/)).toBeInTheDocument();
    expect(screen.getByText(/Consider adding character development/)).toBeInTheDocument();
    // Add more assertions for other feedback as needed
  });
}); 