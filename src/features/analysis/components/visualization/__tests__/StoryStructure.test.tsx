import { render, screen } from '@testing-library/react';
import React from 'react';
import { StoryStructure } from '../StoryStructure';

const mockData = {
  id: 'test-structure',
  data: {
    events: [
      {
        id: 'event1',
        title: 'Introduction',
        description: 'Story begins',
        type: 'plot_point',
        importance: 5,
        position: 0,
      },
      {
        id: 'event2',
        title: 'Character Development',
        description: 'Main character grows',
        type: 'character_arc',
        importance: 4,
        position: 50,
      },
      {
        id: 'event3',
        title: 'Theme Revelation',
        description: 'Major theme revealed',
        type: 'theme_development',
        importance: 3,
        position: 100,
      },
    ],
    title: 'Test Story',
    totalLength: 100,
  },
  metadata: {
    source: 'test',
  },
};

describe('StoryStructure', () => {
  it('renders with loading state', () => {
    render(
      <StoryStructure
        data={mockData}
        isLoading={true}
      />
    );

    expect(screen.getAllByTestId(/skeleton/i)).toHaveLength(3);
  });

  it('renders with error state', () => {
    render(
      <StoryStructure
        data={mockData}
        error="Test error message"
      />
    );

    expect(screen.getByText('Test error message')).toBeInTheDocument();
  });

  it('renders all story events', () => {
    render(
      <StoryStructure
        data={mockData}
      />
    );

    expect(screen.getByText('Introduction')).toBeInTheDocument();
    expect(screen.getByText('Character Development')).toBeInTheDocument();
    expect(screen.getByText('Theme Revelation')).toBeInTheDocument();
  });

  it('renders event descriptions', () => {
    render(
      <StoryStructure
        data={mockData}
      />
    );

    expect(screen.getByText('Story begins')).toBeInTheDocument();
    expect(screen.getByText('Main character grows')).toBeInTheDocument();
    expect(screen.getByText('Major theme revealed')).toBeInTheDocument();
  });

  it('renders legend with all event types', () => {
    render(
      <StoryStructure
        data={mockData}
      />
    );

    expect(screen.getByText('plot point')).toBeInTheDocument();
    expect(screen.getByText('character arc')).toBeInTheDocument();
    expect(screen.getByText('theme development')).toBeInTheDocument();
  });

  it('applies correct styles based on event type', () => {
    render(
      <StoryStructure
        data={mockData}
      />
    );

    const plotPoint = screen.getByText('Introduction').closest('.MuiChip-root');
    const characterArc = screen.getByText('Character Development').closest('.MuiChip-root');
    const themeDev = screen.getByText('Theme Revelation').closest('.MuiChip-root');

    expect(plotPoint).toHaveStyle({ backgroundColor: '#1976d2' });
    expect(characterArc).toHaveStyle({ backgroundColor: '#2e7d32' });
    expect(themeDev).toHaveStyle({ backgroundColor: '#ed6c02' });
  });

  it('applies accessibility attributes', () => {
    render(
      <StoryStructure
        data={mockData}
      />
    );

    const visualization = screen.getByTestId('visualization-story-structure');
    expect(visualization).toHaveAttribute('role', 'img');
    expect(visualization).toHaveAttribute('aria-label', 'story-structure visualization for Story Structure Timeline');
  });
});
