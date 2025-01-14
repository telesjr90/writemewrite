import React, { useRef, useEffect, useState, useCallback } from 'react';
import { useVirtualizer, VirtualizerInstance } from '@tanstack/react-virtual';
import { logger } from '../../logging/config';
import { performanceMonitor } from '../../performance/monitor';

interface VirtualListProps<T> {
  items: T[];
  height: number | string;
  itemHeight: number;
  renderItem: (item: T, index: number) => React.ReactNode;
  overscan?: number;
  className?: string;
  onVisibleItemsChange?: (startIndex: number, endIndex: number) => void;
  onScroll?: (scrollTop: number) => void;
}

export function VirtualList<T>({
  items,
  height,
  itemHeight,
  renderItem,
  overscan = 5,
  className = '',
  onVisibleItemsChange,
  onScroll
}: VirtualListProps<T>) {
  const parentRef = useRef<HTMLDivElement>(null);
  const [isScrolling, setIsScrolling] = useState(false);
  const measurementId = 'virtual-list-render';

  const handleVisibleItemsChange = useCallback((instance: VirtualizerInstance) => {
    const virtualItems = instance.getVirtualItems();
    if (virtualItems.length > 0 && onVisibleItemsChange) {
      onVisibleItemsChange(
        virtualItems[0].index,
        virtualItems[virtualItems.length - 1].index
      );
    }
  }, [onVisibleItemsChange]);

  const virtualizer = useVirtualizer({
    count: items.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => itemHeight,
    overscan,
    scrollingDelay: 150,
    onChange: (instance) => {
      performanceMonitor.startMeasurement(measurementId);
      setIsScrolling(instance.isScrolling);
      handleVisibleItemsChange(instance);
      if (onScroll && parentRef.current) {
        onScroll(parentRef.current.scrollTop);
      }
      performanceMonitor.endMeasurement(measurementId);
    }
  });

  // Log performance metrics
  useEffect(() => {
    const virtualItems = virtualizer.getVirtualItems();
    const metrics = performanceMonitor.getMetrics();
    const lastMetric = metrics[metrics.length - 1];
    
    logger.debug('Virtual list metrics', {
      totalItems: items.length,
      visibleItems: virtualItems.length,
      overscan,
      renderTime: lastMetric?.duration
    });
  }, [items.length, overscan, virtualizer]);

  return (
    <div
      ref={parentRef}
      className={`overflow-auto ${className}`}
      style={{
        height,
        position: 'relative',
        willChange: isScrolling ? 'transform' : undefined
      }}
    >
      <div
        style={{
          height: `${virtualizer.getTotalSize()}px`,
          width: '100%',
          position: 'relative'
        }}
      >
        {virtualizer.getVirtualItems().map((virtualRow) => (
          <div
            key={virtualRow.index}
            data-index={virtualRow.index}
            ref={virtualizer.measureElement}
            className={`virtual-list-item ${isScrolling ? 'is-scrolling' : ''}`}
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              height: `${virtualRow.size}px`,
              transform: `translateY(${virtualRow.start}px)`,
              willChange: isScrolling ? 'transform' : undefined,
              transition: isScrolling ? 'none' : 'transform 0.2s ease-out'
            }}
          >
            {renderItem(items[virtualRow.index], virtualRow.index)}
          </div>
        ))}
      </div>
    </div>
  );
} 