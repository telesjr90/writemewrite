import { fireEvent, render, screen } from '@testing-library/react';
import React from 'react';
import { Visualization } from '../Visualization';

const mockData = {
  id: 'test-id',
  data: { test: 'data' },
  metadata: { source: 'test' },
};

describe('Visualization', () => {
  it('renders title and description', () => {
    render(
      <Visualization
        data={mockData}
        type="character-network"
        title="Test Title"
        description="Test Description"
      >
        <div>Test Content</div>
      </Visualization>
    );

    expect(screen.getByText('Test Title')).toBeInTheDocument();
    expect(screen.getByText('Test Description')).toBeInTheDocument();
  });

  it('shows loading state', () => {
    render(
      <Visualization
        data={mockData}
        type="character-network"
        title="Test Title"
        isLoading={true}
      >
        <div>Test Content</div>
      </Visualization>
    );

    expect(screen.queryByText('Test Title')).not.toBeInTheDocument();
    expect(screen.getAllByTestId(/skeleton/i)).toHaveLength(3);
  });

  it('shows error message in snackbar', () => {
    render(
      <Visualization
        data={mockData}
        type="character-network"
        title="Test Title"
        error="Test Error"
      >
        <div>Test Content</div>
      </Visualization>
    );

    expect(screen.getByText('Test Error')).toBeInTheDocument();
  });

  it('closes error snackbar when clicked', () => {
    render(
      <Visualization
        data={mockData}
        type="character-network"
        title="Test Title"
        error="Test Error"
      >
        <div>Test Content</div>
      </Visualization>
    );

    const closeButton = screen.getByLabelText('Close');
    fireEvent.click(closeButton);

    expect(screen.queryByText('Test Error')).not.toBeInTheDocument();
  });

  it('renders children content', () => {
    render(
      <Visualization
        data={mockData}
        type="character-network"
        title="Test Title"
      >
        <div>Test Child Content</div>
      </Visualization>
    );

    expect(screen.getByText('Test Child Content')).toBeInTheDocument();
  });

  it('applies correct ARIA attributes', () => {
    render(
      <Visualization
        data={mockData}
        type="character-network"
        title="Test Title"
      >
        <div>Test Content</div>
      </Visualization>
    );

    const region = screen.getByRole('region');
    expect(region).toHaveAttribute('aria-label', 'Test Title visualization');

    const visualization = screen.getByTestId('visualization-character-network');
    expect(visualization).toHaveAttribute('role', 'img');
    expect(visualization).toHaveAttribute('aria-label', 'character-network visualization for Test Title');
  });
});
