import { fireEvent, render, screen } from '@testing-library/react';
import { axe, toHaveNoViolations } from 'jest-axe';
import React from 'react';
import { VirtualizedList } from '../VirtualizedList';

expect.extend(toHaveNoViolations);

describe('VirtualizedList', () => {
  // Create a large dataset
  const createItems = (count: number) =>
    Array.from({ length: count }, (_, i) => ({
      id: `item-${i}`,
      content: `Item ${i + 1}`,
    }));

  const mockItems = createItems(100);

  it('renders with default props', () => {
    render(<VirtualizedList items={mockItems} />);
    expect(screen.getByText('Virtualized List')).toBeInTheDocument();
    expect(screen.getByText('Showing 100 items with virtualization')).toBeInTheDocument();
  });

  it('renders with custom title', () => {
    render(<VirtualizedList items={mockItems} title="Custom List" />);
    expect(screen.getByText('Custom List')).toBeInTheDocument();
  });

  it('renders only visible items', () => {
    const { container } = render(
      <VirtualizedList
        items={mockItems}
        containerHeight={200}
        itemHeight={50}
        overscan={1}
      />
    );

    // With container height 200 and item height 50, we should see 4 items
    // Plus overscan of 1 on each side, total 6 items
    const listItems = screen.getAllByTestId('list-item');
    expect(listItems).toHaveLength(6);
  });

  it('updates visible items on scroll', () => {
    const { container } = render(
      <VirtualizedList
        items={mockItems}
        containerHeight={200}
        itemHeight={50}
        overscan={1}
      />
    );

    const scrollContainer = container.querySelector('[role="presentation"]');
    expect(scrollContainer).toBeTruthy();

    if (scrollContainer) {
      // Initial items
      expect(screen.getByText('Item 1')).toBeInTheDocument();

      // Simulate scroll
      fireEvent.scroll(scrollContainer, { target: { scrollTop: 200 } });

      // Should show items from new scroll position
      expect(screen.getByText('Item 5')).toBeInTheDocument();
    }
  });

  it('maintains correct total scroll height', () => {
    const { container } = render(
      <VirtualizedList
        items={mockItems}
        containerHeight={200}
        itemHeight={50}
      />
    );

    const scrollContainer = container.querySelector('[role="presentation"]');
    const scrollHeight = scrollContainer?.scrollHeight;

    // Total height should be number of items * item height
    expect(scrollHeight).toBe(100 * 50);
  });

  it('shows correct range information', () => {
    render(
      <VirtualizedList
        items={mockItems}
        containerHeight={200}
        itemHeight={50}
        overscan={1}
      />
    );

    // Initial range should be visible
    expect(screen.getByText('Visible range: 1 - 6 of 100')).toBeInTheDocument();
  });

  it('handles empty items array', () => {
    render(<VirtualizedList items={[]} />);
    expect(screen.getByText('Showing 0 items with virtualization')).toBeInTheDocument();
    expect(screen.getByText('Visible range: 1 - 0 of 0')).toBeInTheDocument();
  });

  describe('accessibility', () => {
    it('has no accessibility violations', async () => {
      const { container } = render(<VirtualizedList items={mockItems} />);
      const results = await axe(container);
      expect(results).toHaveNoViolations();
    });

    it('has proper ARIA attributes', () => {
      render(<VirtualizedList items={mockItems} />);
      const list = screen.getByRole('list');
      expect(list).toHaveAttribute('aria-label', 'Virtualized List');
      expect(list).toHaveAttribute('aria-rowcount', '100');
    });

    it('has keyboard navigation', () => {
      render(<VirtualizedList items={mockItems} />);
      const listItems = screen.getAllByRole('listitem');

      // First item should be focusable
      listItems[0].focus();
      expect(document.activeElement).toBe(listItems[0]);

      // Should be able to navigate with arrow keys
      fireEvent.keyDown(listItems[0], { key: 'ArrowDown' });
      expect(document.activeElement).toBe(listItems[1]);

      fireEvent.keyDown(listItems[1], { key: 'ArrowUp' });
      expect(document.activeElement).toBe(listItems[0]);
    });

    it('announces item count and range', () => {
      render(<VirtualizedList items={mockItems} />);
      const status = screen.getByRole('status');
      expect(status).toHaveTextContent('Showing 100 items with virtualization');
      expect(status).toHaveAttribute('aria-live', 'polite');
    });
  });
});
