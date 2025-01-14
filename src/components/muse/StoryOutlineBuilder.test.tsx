import React from 'react';
import { render, screen, fireEvent } from '../../types/test-utils';
import StoryOutlineBuilder from './StoryOutlineBuilder';
import { database } from '../../firebaseConfig';
import { analyzeOutline } from '../../utils/feedback';
import { exportToPDF, exportToWord, exportToPlainText } from '../../utils/export';

// Mock Firebase
jest.mock('../../firebaseConfig', () => ({
  database: {
    ref: jest.fn().mockReturnThis(),
    push: jest.fn(),
  },
}));

jest.mock('../../utils/feedback', () => ({
  analyzeOutline: jest.fn(),
}));

jest.mock('../../utils/export', () => ({
  exportToPDF: jest.fn(),
  exportToWord: jest.fn(),
  exportToPlainText: jest.fn(),
}));

describe('StoryOutlineBuilder', () => {
  it('renders the Story Outline Builder component', () => {
    render(<StoryOutlineBuilder />);
    
    expect(screen.getByText('Story Outline Builder')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Story Title')).toBeInTheDocument();
    expect(screen.getByText('Add Act')).toBeInTheDocument();
    expect(screen.getByText('Save Outline')).toBeInTheDocument();
  });

  it('adds a new act', () => {
    render(<StoryOutlineBuilder />);
    
    fireEvent.change(screen.getByPlaceholderText('Story Title'), { target: { value: 'My Story' } });
    fireEvent.click(screen.getByText('Add Act'));

    expect(screen.getByPlaceholderText('Act Title')).toBeInTheDocument(); // Check if act title input is present
  });

  it('saves the outline', () => {
    render(<StoryOutlineBuilder />);
    
    fireEvent.change(screen.getByPlaceholderText('Story Title'), { target: { value: 'My Story' } });
    fireEvent.click(screen.getByText('Add Act'));
    
    const actTitleInput = screen.getByPlaceholderText('Act Title');
    fireEvent.change(actTitleInput, { target: { value: 'Act 1' } });
    fireEvent.click(screen.getByText('Save Outline'));

    expect(database.ref).toHaveBeenCalledWith('storyOutlines'); // Check if ref was called
    expect(database.ref().push).toHaveBeenCalledWith(expect.objectContaining({
      title: 'My Story',
      acts: expect.any(Array),
    })); // Check if push was called with the correct data
  });

  it('updates act title correctly', () => {
    render(<StoryOutlineBuilder />);
    
    fireEvent.change(screen.getByPlaceholderText('Story Title'), { target: { value: 'My Story' } });
    fireEvent.click(screen.getByText('Add Act'));
    
    const actTitleInput = screen.getByPlaceholderText('Act Title');
    fireEvent.change(actTitleInput, { target: { value: 'Act 1' } });

    expect(actTitleInput.value).toBe('Act 1'); // Check if the act title input updates correctly
  });

  it('displays feedback based on the outline', () => {
    (analyzeOutline as jest.Mock).mockReturnValue(['Consider adding more acts to enhance the story structure.']);
    
    render(<StoryOutlineBuilder />);
    
    fireEvent.change(screen.getByPlaceholderText('Story Title'), { target: { value: 'My Story' } });
    fireEvent.click(screen.getByText('Add Act'));
    
    expect(screen.getByText('Feedback')).toBeInTheDocument(); // Check if feedback section is rendered
    expect(screen.getByText('Consider adding more acts to enhance the story structure.')).toBeInTheDocument(); // Check if feedback message is displayed
  });

  it('renders the export buttons', () => {
    render(<StoryOutlineBuilder />);
    
    expect(screen.getByText('Export Options')).toBeInTheDocument();
    expect(screen.getByText('Export as PDF')).toBeInTheDocument();
    expect(screen.getByText('Export as Word')).toBeInTheDocument();
    expect(screen.getByText('Export as Plain Text')).toBeInTheDocument();
  });

  it('exports the outline as PDF', () => {
    render(<StoryOutlineBuilder />);
    
    fireEvent.change(screen.getByPlaceholderText('Story Title'), { target: { value: 'My Story' } });
    fireEvent.click(screen.getByText('Add Act'));
    
    const actTitleInput = screen.getByPlaceholderText('Act Title');
    fireEvent.change(actTitleInput, { target: { value: 'Act 1' } });
    
    fireEvent.click(screen.getByText('Export as PDF'));

    expect(exportToPDF).toHaveBeenCalled(); // Check if exportToPDF was called
  });

  it('exports the outline as Word', () => {
    render(<StoryOutlineBuilder />);
    
    fireEvent.change(screen.getByPlaceholderText('Story Title'), { target: { value: 'My Story' } });
    fireEvent.click(screen.getByText('Add Act'));
    
    const actTitleInput = screen.getByPlaceholderText('Act Title');
    fireEvent.change(actTitleInput, { target: { value: 'Act 1' } });
    
    fireEvent.click(screen.getByText('Export as Word'));

    expect(exportToWord).toHaveBeenCalled(); // Check if exportToWord was called
  });

  it('exports the outline as Plain Text', () => {
    render(<StoryOutlineBuilder />);
    
    fireEvent.change(screen.getByPlaceholderText('Story Title'), { target: { value: 'My Story' } });
    fireEvent.click(screen.getByText('Add Act'));
    
    const actTitleInput = screen.getByPlaceholderText('Act Title');
    fireEvent.change(actTitleInput, { target: { value: 'Act 1' } });
    
    fireEvent.click(screen.getByText('Export as Plain Text'));

    expect(exportToPlainText).toHaveBeenCalled(); // Check if exportToPlainText was called
  });
}); 