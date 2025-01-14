import { fireEvent, render, screen } from '@testing-library/react';
import React from 'react';
import { WorldBuilder } from '../WorldBuilder';

describe('WorldBuilder', () => {
  const mockOnSave = jest.fn();

  it('renders without crashing', () => {
    render(<WorldBuilder />);
    expect(screen.getByRole('region')).toBeInTheDocument();
  });

  it('allows adding new elements', () => {
    render(<WorldBuilder onSave={mockOnSave} />);

    const addButton = screen.getByRole('button', { name: /add new world element/i });
    fireEvent.click(addButton);

    expect(screen.getByDisplayValue('New Element')).toBeInTheDocument();
  });

  it('allows selecting element categories', () => {
    render(<WorldBuilder />);

    const categorySelect = screen.getByRole('combobox', { name: /select element category/i });
    fireEvent.change(categorySelect, { target: { value: 'culture' } });

    expect(categorySelect).toHaveValue('culture');
  });

  it('allows editing element names', () => {
    render(<WorldBuilder />);

    const addButton = screen.getByRole('button', { name: /add new world element/i });
    fireEvent.click(addButton);

    const nameInput = screen.getByDisplayValue('New Element');
    fireEvent.change(nameInput, { target: { value: 'Updated Element' } });

    expect(screen.getByDisplayValue('Updated Element')).toBeInTheDocument();
  });

  it('allows deleting elements', () => {
    render(<WorldBuilder />);

    const addButton = screen.getByRole('button', { name: /add new world element/i });
    fireEvent.click(addButton);

    const elementName = 'New Element';
    const deleteButton = screen.getByRole('button', { name: new RegExp(`delete element: ${elementName}`, 'i') });
    fireEvent.click(deleteButton);

    expect(screen.queryByDisplayValue(elementName)).not.toBeInTheDocument();
  });

  it('shows element details when selected', () => {
    render(<WorldBuilder />);

    const addButton = screen.getByRole('button', { name: /add new world element/i });
    fireEvent.click(addButton);

    const elementCard = screen.getByDisplayValue('New Element').closest('[role="listitem"]');
    fireEvent.click(elementCard!);

    expect(screen.getByText('Element Details')).toBeInTheDocument();
    expect(screen.getByLabelText('Type')).toBeInTheDocument();
    expect(screen.getByLabelText('Description')).toBeInTheDocument();
  });

  it('allows editing element details', () => {
    render(<WorldBuilder />);

    const addButton = screen.getByRole('button', { name: /add new world element/i });
    fireEvent.click(addButton);

    const elementCard = screen.getByDisplayValue('New Element').closest('[role="listitem"]');
    fireEvent.click(elementCard!);

    const typeSelect = screen.getByLabelText('Type');
    fireEvent.change(typeSelect, { target: { value: 'culture' } });

    const descriptionInput = screen.getByLabelText('Description');
    fireEvent.change(descriptionInput, { target: { value: 'Test description' } });

    expect(typeSelect).toHaveValue('culture');
    expect(descriptionInput).toHaveValue('Test description');
  });

  it('applies custom className', () => {
    render(<WorldBuilder className="custom-class" />);
    expect(screen.getByRole('region')).toHaveClass('custom-class');
  });

  it('maintains ARIA roles for accessibility', () => {
    render(<WorldBuilder />);

    expect(screen.getByRole('region')).toHaveAttribute('aria-label', 'World Builder Editor');
    expect(screen.getByRole('list')).toBeInTheDocument();
    expect(screen.getByRole('combobox', { name: /select element category/i })).toBeInTheDocument();
  });
});
