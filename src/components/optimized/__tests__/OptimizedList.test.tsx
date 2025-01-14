import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { OptimizedList, ListItem } from '../OptimizedList';
import { PerformanceMonitor } from '../../../utils/performanceMonitor';

jest.mock('react-window', () => ({
  FixedSizeList: ({ children, itemCount }: any) => (
    <div data-testid="virtual-list">
      {Array.from({ length: itemCount }).map((_, index) =>
        children({ index, style: {} })
      )}
    </div>
  ),
}));

jest.mock('../../../utils/performanceMonitor');

describe('OptimizedList', () => {
  const mockItems: ListItem[] = [
    { id: '1', content: 'Item 1', type: 'text' },
    { id: '2', content: 'Item 2', type: 'text' },
    { id: '3', content: { data: 'Item 3' }, type: 'json' },
  ];

  const defaultProps = {
    items: mockItems,
    height: 400,
    width: 300,
    itemHeight: 50,
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('rendering', () => {
    it('should render all items', () => {
      render(<OptimizedList {...defaultProps} />);
      
      mockItems.forEach(item => {
        const content = typeof item.content === 'string' 
          ? item.content 
          : JSON.stringify(item.content, null, 2);
        expect(screen.getByText(content)).toBeInTheDocument();
      });
    });

    it('should render with custom item renderer', () => {
      const CustomItem = ({ item }: { item: ListItem }) => (
        <div data-testid={`custom-item-${item.id}`}>
          Custom: {String(item.content)}
        </div>
      );

      render(
        <OptimizedList
          {...defaultProps}
          renderItem={(item) => <CustomItem item={item} />}
        />
      );

      mockItems.forEach(item => {
        expect(screen.getByTestId(`custom-item-${item.id}`)).toBeInTheDocument();
      });
    });

    it('should show loading state when hasMore is true', () => {
      const loadMoreItems = jest.fn();
      
      render(
        <OptimizedList
          {...defaultProps}
          hasMore={true}
          loadMoreItems={loadMoreItems}
        />
      );

      expect(screen.getByText('Loading more...')).toBeInTheDocument();
      expect(loadMoreItems).toHaveBeenCalled();
    });
  });

  describe('interactions', () => {
    it('should handle item clicks', () => {
      const onItemClick = jest.fn();
      
      render(
        <OptimizedList
          {...defaultProps}
          onItemClick={onItemClick}
        />
      );

      fireEvent.click(screen.getByText('Item 1'));
      expect(onItemClick).toHaveBeenCalledWith(mockItems[0]);
    });

    it('should handle load more', async () => {
      const loadMoreItems = jest.fn().mockResolvedValue(undefined);
      
      render(
        <OptimizedList
          {...defaultProps}
          hasMore={true}
          loadMoreItems={loadMoreItems}
        />
      );

      expect(loadMoreItems).toHaveBeenCalled();
    });
  });

  describe('performance monitoring', () => {
    it('should record render time metrics', () => {
      render(<OptimizedList {...defaultProps} />);
      
      expect(PerformanceMonitor.recordMetric).toHaveBeenCalledWith(
        'list_render_time',
        expect.any(Number)
      );
    });

    it('should record cleanup time metrics on unmount', () => {
      const { unmount } = render(<OptimizedList {...defaultProps} />);
      unmount();
      
      expect(PerformanceMonitor.recordMetric).toHaveBeenCalledWith(
        'list_cleanup_time',
        expect.any(Number)
      );
    });
  });

  describe('error handling', () => {
    it('should render error boundary on error', () => {
      const ErrorComponent = () => {
        throw new Error('Test error');
      };

      render(
        <OptimizedList
          {...defaultProps}
          renderItem={() => <ErrorComponent />}
        />
      );

      expect(screen.getAllByText('Error loading content')).toHaveLength(mockItems.length);
      expect(PerformanceMonitor.recordMetric).toHaveBeenCalledWith(
        'list_render_error',
        1
      );
    });
  });

  describe('memoization', () => {
    it('should not re-render items when props are unchanged', () => {
      const renderItem = jest.fn((item: ListItem) => (
        <div>{String(item.content)}</div>
      ));

      const { rerender } = render(
        <OptimizedList
          {...defaultProps}
          renderItem={renderItem}
        />
      );

      const initialRenderCount = renderItem.mock.calls.length;
      rerender(
        <OptimizedList
          {...defaultProps}
          renderItem={renderItem}
        />
      );

      expect(renderItem.mock.calls.length).toBe(initialRenderCount);
    });

    it('should re-render when items change', () => {
      const renderItem = jest.fn((item: ListItem) => (
        <div>{String(item.content)}</div>
      ));

      const { rerender } = render(
        <OptimizedList
          {...defaultProps}
          renderItem={renderItem}
        />
      );

      const newItems = [...mockItems, { id: '4', content: 'Item 4', type: 'text' }];
      rerender(
        <OptimizedList
          {...defaultProps}
          items={newItems}
          renderItem={renderItem}
        />
      );

      expect(renderItem).toHaveBeenCalledWith(
        expect.objectContaining({ id: '4' }),
        expect.any(Object)
      );
    });
  });
}); 