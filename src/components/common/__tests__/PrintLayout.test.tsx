import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { PrintLayout } from '../PrintLayout';

const mockSections = [
  {
    id: '1',
    title: 'Section 1',
    content: <div>Section 1 Content</div>,
    pageBreak: true,
    showHeader: true,
    showFooter: true,
  },
  {
    id: '2',
    title: 'Section 2',
    content: <div>Section 2 Content</div>,
    columns: 2,
    orientation: 'landscape' as const,
  },
  {
    id: '3',
    title: 'Section 3',
    content: <div>Section 3 Content</div>,
    columns: 3,
    pageBreak: true,
  },
];

const mockHeader = {
  title: 'Document Title',
  subtitle: 'Document Subtitle',
  logo: 'logo.png',
  date: true,
  pageNumber: true,
};

const mockFooter = {
  text: 'Footer Text',
  copyright: true,
  pageNumber: true,
  date: true,
};

describe('PrintLayout', () => {
  const mockOnPrint = jest.fn();
  const mockOnPreview = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    window.print = jest.fn();
  });

  it('renders all sections correctly', () => {
    render(
      <PrintLayout
        sections={mockSections}
        header={mockHeader}
        footer={mockFooter}
      />
    );

    expect(screen.getByText('Section 1 Content')).toBeInTheDocument();
    expect(screen.getByText('Section 2 Content')).toBeInTheDocument();
    expect(screen.getByText('Section 3 Content')).toBeInTheDocument();
  });

  it('renders header and footer correctly', () => {
    render(
      <PrintLayout
        sections={mockSections}
        header={mockHeader}
        footer={mockFooter}
      />
    );

    expect(screen.getByText('Document Title')).toBeInTheDocument();
    expect(screen.getByText('Document Subtitle')).toBeInTheDocument();
    expect(screen.getByAltText('Logo')).toBeInTheDocument();
    expect(screen.getByText('Footer Text')).toBeInTheDocument();
    expect(screen.getByText(`© ${new Date().getFullYear()} All rights reserved.`)).toBeInTheDocument();
  });

  it('handles print action correctly', () => {
    render(
      <PrintLayout
        sections={mockSections}
        onPrint={mockOnPrint}
      />
    );

    const printButton = screen.getByText('Print');
    fireEvent.click(printButton);

    expect(mockOnPrint).toHaveBeenCalled();
    expect(window.print).toHaveBeenCalled();
  });

  it('handles preview action correctly', () => {
    render(
      <PrintLayout
        sections={mockSections}
        onPreview={mockOnPreview}
      />
    );

    const previewButton = screen.getByText('Preview');
    fireEvent.click(previewButton);

    expect(mockOnPreview).toHaveBeenCalled();
    expect(screen.getByText('Print Preview')).toBeInTheDocument();
  });

  it('handles page navigation correctly', () => {
    render(
      <PrintLayout
        sections={mockSections}
        header={mockHeader}
      />
    );

    const nextButton = screen.getByLabelText('Next page');
    const prevButton = screen.getByLabelText('Previous page');

    fireEvent.click(nextButton);
    expect(screen.getByText('Page 2 of 3')).toBeInTheDocument();

    fireEvent.click(nextButton);
    expect(screen.getByText('Page 3 of 3')).toBeInTheDocument();

    fireEvent.click(prevButton);
    expect(screen.getByText('Page 2 of 3')).toBeInTheDocument();
  });

  it('handles page size changes correctly', () => {
    render(
      <PrintLayout
        sections={mockSections}
      />
    );

    const pageSizeSelect = screen.getByRole('combobox');
    fireEvent.change(pageSizeSelect, { target: { value: 'letter' } });

    const style = document.getElementById('print-styles');
    expect(style?.innerHTML).toContain('size: letter');
  });

  it('applies column layouts correctly', () => {
    render(
      <PrintLayout
        sections={mockSections}
      />
    );

    const section2 = screen.getByText('Section 2 Content').closest('.grid');
    const section3 = screen.getByText('Section 3 Content').closest('.grid');

    expect(section2).toHaveClass('grid-cols-2');
    expect(section3).toHaveClass('grid-cols-3');
  });

  it('handles preview mode close correctly', () => {
    render(
      <PrintLayout
        sections={mockSections}
      />
    );

    const previewButton = screen.getByText('Preview');
    fireEvent.click(previewButton);

    const closeButton = screen.getByLabelText('Close preview');
    fireEvent.click(closeButton);

    expect(screen.queryByText('Print Preview')).not.toBeInTheDocument();
  });

  it('applies custom className correctly', () => {
    const customClass = 'custom-class';
    render(
      <PrintLayout
        sections={mockSections}
        className={customClass}
      />
    );

    const container = screen.getByTestId('print-layout');
    expect(container).toHaveClass(customClass);
  });

  it('handles printing state correctly', async () => {
    render(
      <PrintLayout
        sections={mockSections}
        onPrint={mockOnPrint}
      />
    );

    const printButton = screen.getByText('Print');
    fireEvent.click(printButton);

    expect(screen.getByText('Printing...')).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.getByText('Print')).toBeInTheDocument();
    });
  });

  it('renders without optional props', () => {
    const minimalSections = [
      {
        id: '1',
        title: 'Simple Section',
        content: <div>Simple Content</div>,
      },
    ];

    render(
      <PrintLayout
        sections={minimalSections}
      />
    );

    expect(screen.getByText('Simple Content')).toBeInTheDocument();
    expect(screen.queryByText('Document Title')).not.toBeInTheDocument();
    expect(screen.queryByText('Footer Text')).not.toBeInTheDocument();
  });
}); 