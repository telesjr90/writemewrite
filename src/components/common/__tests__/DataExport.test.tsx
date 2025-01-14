import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { DataExport } from '../DataExport';

const mockData = [
  { id: 1, name: 'John Doe', age: 30, date: '2024-01-01' },
  { id: 2, name: 'Jane Smith', age: 25, date: '2024-01-02' },
];

const mockFields = [
  { key: 'id', label: 'ID', type: 'number' },
  { key: 'name', label: 'Name', type: 'string' },
  { key: 'age', label: 'Age', type: 'number' },
  { key: 'date', label: 'Date', type: 'date' },
];

describe('DataExport', () => {
  const mockOnExport = jest.fn(() => Promise.resolve());

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders all format options correctly', () => {
    render(
      <DataExport
        data={mockData}
        fields={mockFields}
        onExport={mockOnExport}
      />
    );

    expect(screen.getByText('csv')).toBeInTheDocument();
    expect(screen.getByText('json')).toBeInTheDocument();
    expect(screen.getByText('pdf')).toBeInTheDocument();
    expect(screen.getByText('excel')).toBeInTheDocument();
  });

  it('renders all fields correctly', () => {
    render(
      <DataExport
        data={mockData}
        fields={mockFields}
        onExport={mockOnExport}
      />
    );

    expect(screen.getByText('ID')).toBeInTheDocument();
    expect(screen.getByText('Name')).toBeInTheDocument();
    expect(screen.getByText('Age')).toBeInTheDocument();
    expect(screen.getByText('Date')).toBeInTheDocument();
  });

  it('handles format selection correctly', () => {
    render(
      <DataExport
        data={mockData}
        fields={mockFields}
        onExport={mockOnExport}
      />
    );

    const jsonFormat = screen.getByText('json');
    fireEvent.click(jsonFormat);

    expect(jsonFormat.closest('button')).toHaveClass('bg-blue-50');
  });

  it('handles field selection correctly', () => {
    render(
      <DataExport
        data={mockData}
        fields={mockFields}
        onExport={mockOnExport}
      />
    );

    const checkboxes = screen.getAllByRole('checkbox');
    const nameCheckbox = checkboxes.find(
      checkbox => checkbox.closest('label')?.textContent?.includes('Name')
    );

    if (nameCheckbox) {
      fireEvent.click(nameCheckbox);
      expect(nameCheckbox).not.toBeChecked();
    }
  });

  it('handles select all/none correctly', () => {
    render(
      <DataExport
        data={mockData}
        fields={mockFields}
        onExport={mockOnExport}
      />
    );

    const selectNone = screen.getByText('Select None');
    fireEvent.click(selectNone);

    const checkboxes = screen.getAllByRole('checkbox');
    checkboxes
      .filter(checkbox => checkbox.closest('label')?.textContent?.includes('Name'))
      .forEach(checkbox => {
        expect(checkbox).not.toBeChecked();
      });

    const selectAll = screen.getByText('Select All');
    fireEvent.click(selectAll);

    checkboxes
      .filter(checkbox => checkbox.closest('label')?.textContent?.includes('Name'))
      .forEach(checkbox => {
        expect(checkbox).toBeChecked();
      });
  });

  it('handles export options changes correctly', () => {
    render(
      <DataExport
        data={mockData}
        fields={mockFields}
        onExport={mockOnExport}
      />
    );

    const filenameInput = screen.getByPlaceholderText('export.csv');
    fireEvent.change(filenameInput, { target: { value: 'test-export.csv' } });

    const includeHeadersCheckbox = screen.getByLabelText('Include Headers');
    fireEvent.click(includeHeadersCheckbox);
    expect(includeHeadersCheckbox).not.toBeChecked();

    const dateFormatInput = screen.getByPlaceholderText('YYYY-MM-DD');
    fireEvent.change(dateFormatInput, { target: { value: 'DD/MM/YYYY' } });
  });

  it('handles export action correctly', async () => {
    render(
      <DataExport
        data={mockData}
        fields={mockFields}
        onExport={mockOnExport}
      />
    );

    const exportButton = screen.getByText('Export Data');
    fireEvent.click(exportButton);

    expect(screen.getByText('Exporting...')).toBeInTheDocument();
    await waitFor(() => {
      expect(mockOnExport).toHaveBeenCalled();
    });
  });

  it('handles export errors correctly', async () => {
    const mockError = new Error('Export failed');
    const mockOnExportError = jest.fn(() => Promise.reject(mockError));

    render(
      <DataExport
        data={mockData}
        fields={mockFields}
        onExport={mockOnExportError}
      />
    );

    const exportButton = screen.getByText('Export Data');
    fireEvent.click(exportButton);

    await waitFor(() => {
      expect(screen.getByText('Export failed')).toBeInTheDocument();
    });
  });

  it('disables export button when no fields are selected', () => {
    render(
      <DataExport
        data={mockData}
        fields={mockFields}
        onExport={mockOnExport}
      />
    );

    const selectNone = screen.getByText('Select None');
    fireEvent.click(selectNone);

    const exportButton = screen.getByText('Export Data');
    expect(exportButton).toBeDisabled();
  });

  it('shows CSV-specific options only when CSV format is selected', () => {
    render(
      <DataExport
        data={mockData}
        fields={mockFields}
        onExport={mockOnExport}
      />
    );

    expect(screen.getByText('Delimiter')).toBeInTheDocument();

    const jsonFormat = screen.getByText('json');
    fireEvent.click(jsonFormat);

    expect(screen.queryByText('Delimiter')).not.toBeInTheDocument();
  });

  it('displays correct number of records', () => {
    render(
      <DataExport
        data={mockData}
        fields={mockFields}
        onExport={mockOnExport}
      />
    );

    expect(screen.getByText('2 records selected for export')).toBeInTheDocument();
  });

  it('applies custom className correctly', () => {
    const customClass = 'custom-class';
    render(
      <DataExport
        data={mockData}
        fields={mockFields}
        onExport={mockOnExport}
        className={customClass}
      />
    );

    const container = screen.getByTestId('data-export');
    expect(container).toHaveClass(customClass);
  });
}); 