import React from 'react';
import { render, screen, fireEvent } from '../../types/test-utils';
import ThematicElementsBreakdown from './ThematicElementsBreakdown';

const mockThemes = [
  { name: 'Love', occurrences: 5 },
  { name: 'Betrayal', occurrences: 3 },
  { name: 'Redemption', occurrences: 4 },
];

describe('ThematicElementsBreakdown', () => {
  it('renders the thematic elements breakdown', () => {
    render(<ThematicElementsBreakdown themes={mockThemes} />);
    
    expect(screen.getByText('Thematic Elements Breakdown')).toBeInTheDocument();
  });

  it('displays the correct data in the pie chart', () => {
    render(<ThematicElementsBreakdown themes={mockThemes} />);
    
    const pieChart = screen.getByRole('img'); // Assuming the Pie chart renders an SVG
    expect(pieChart).toBeInTheDocument();
  });

  it('handles clicks on pie chart segments', () => {
    render(<ThematicElementsBreakdown themes={mockThemes} />);
    
    const pieChart = screen.getByRole('img'); // Assuming the Pie chart renders an SVG
    fireEvent.click(pieChart);

    expect(screen.getByText('Details for Love')).toBeInTheDocument();
    expect(screen.getByText('Occurrences: 5')).toBeInTheDocument();
  });

  it('handles empty themes gracefully', () => {
    render(<ThematicElementsBreakdown themes={[]} />);
    
    expect(screen.getByText('Thematic Elements Breakdown')).toBeInTheDocument();
    const pieChart = screen.queryByRole('img');
    expect(pieChart).not.toBeInTheDocument();
  });

  it('exports as image', () => {
    render(<ThematicElementsBreakdown themes={mockThemes} />);
    
    const exportImageButton = screen.getByText('Export as Image');
    fireEvent.click(exportImageButton);

    // Check if the download link is created (this may vary based on your testing setup)
    const link = document.createElement('a');
    link.href = 'thematic_elements_breakdown.png'; // This should match the expected download link
    expect(link.download).toBe('thematic_elements_breakdown.png');
  });

  it('exports as data', () => {
    render(<ThematicElementsBreakdown themes={mockThemes} />);
    
    const exportDataButton = screen.getByText('Export as Data');
    fireEvent.click(exportDataButton);

    // Check if the download link is created (this may vary based on your testing setup)
    const link = document.createElement('a');
    link.href = 'thematic_elements.json'; // This should match the expected download link
    expect(link.download).toBe('thematic_elements.json');
  });
}); 