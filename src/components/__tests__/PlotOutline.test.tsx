import { fireEvent, render, screen } from '@testing-library/react';
import React from 'react';
import { StoryStructure } from '../../types/dramatica';
import { PlotOutline } from '../PlotOutline';

describe('PlotOutline', () => {
  const mockInitialStructure: StoryStructure = {
    acts: [
      {
        name: 'Act 1',
        scenes: [
          {
            summary: 'Opening scene',
            characters: [],
            location: '',
            timeframe: '',
            significance: 0,
            themes: [],
          },
        ],
        themes: [],
        plotPoints: [],
        throughlines: [],
      },
    ],
    throughlines: [],
    plotPoints: [],
    dramaticElements: [],
    analysis: {
      pacing: 0,
      tension: 0,
      coherence: 0,
      thematicStrength: 0,
    },
  };

  const mockOnSave = jest.fn();

  it('renders without crashing', () => {
    render(<PlotOutline />);
    expect(screen.getByRole('region')).toBeInTheDocument();
  });

  it('renders with initial structure', () => {
    render(<PlotOutline initialStructure={mockInitialStructure} />);
    expect(screen.getByText('Act 1')).toBeInTheDocument();
    expect(screen.getByDisplayValue('Opening scene')).toBeInTheDocument();
  });

  it('allows adding new acts', () => {
    render(<PlotOutline initialStructure={mockInitialStructure} onSave={mockOnSave} />);

    const addActButton = screen.getByRole('button', { name: /add new act/i });
    fireEvent.click(addActButton);

    expect(screen.getByDisplayValue('Act 2')).toBeInTheDocument();
  });

  it('allows adding new scenes', () => {
    render(<PlotOutline initialStructure={mockInitialStructure} onSave={mockOnSave} />);

    const addSceneButton = screen.getByRole('button', { name: /add scene to act 1/i });
    fireEvent.click(addSceneButton);

    const scenes = screen.getAllByRole('textbox');
    expect(scenes).toHaveLength(3); // Act name input + 2 scene summary inputs
  });

  it('allows editing scene summaries', () => {
    render(<PlotOutline initialStructure={mockInitialStructure} onSave={mockOnSave} />);

    const sceneSummaryInput = screen.getByDisplayValue('Opening scene');
    fireEvent.change(sceneSummaryInput, { target: { value: 'Updated opening scene' } });

    expect(screen.getByDisplayValue('Updated opening scene')).toBeInTheDocument();
  });

  it('allows editing act names', () => {
    render(<PlotOutline initialStructure={mockInitialStructure} onSave={mockOnSave} />);

    const actNameInput = screen.getByDisplayValue('Act 1');
    fireEvent.change(actNameInput, { target: { value: 'First Act' } });

    expect(screen.getByDisplayValue('First Act')).toBeInTheDocument();
  });

  it('applies custom className', () => {
    render(<PlotOutline className="custom-class" />);
    expect(screen.getByRole('region')).toHaveClass('custom-class');
  });

  it('maintains ARIA roles for accessibility', () => {
    render(<PlotOutline initialStructure={mockInitialStructure} />);

    expect(screen.getByRole('region')).toHaveAttribute('aria-label', 'Plot Outline Editor');
    expect(screen.getAllByRole('list')).toHaveLength(2); // Acts list and scenes list
  });
});
