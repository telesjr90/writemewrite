import React, { useRef, useEffect, useState } from 'react';
import { useVirtualizer, VirtualizerInstance } from '@tanstack/react-virtual';

interface VirtualizedListProps<T> {
  items: T[];
  height: number;
  itemHeight: number;
  renderItem: (item: T) => React.ReactNode;
  overscan?: number;
}

export function VirtualizedList<T>({ 
  items,
  height,
  itemHeight,
  renderItem,
  overscan = 5
}: VirtualizedListProps<T>) {
  const parentRef = useRef<HTMLDivElement>(null);
  const [isScrolling, setIsScrolling] = useState(false);

  const rowVirtualizer = useVirtualizer({
    count: items.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => itemHeight,
    overscan,
    scrollingDelay: 150,
    onChange: (instance: VirtualizerInstance) => {
      setIsScrolling(instance.isScrolling);
    }
  });

  return (
    <div
      ref={parentRef}
      className="List"
      style={{
        height,
        overflow: 'auto',
        position: 'relative',
        willChange: isScrolling ? 'transform' : undefined
      }}
    >
      <div
        style={{
          height: `${rowVirtualizer.getTotalSize()}px`,
          width: '100%',
          position: 'relative'
        }}
      >
        {rowVirtualizer.getVirtualItems().map((virtualRow) => (
          <div
            key={virtualRow.index}
            data-index={virtualRow.index}
            ref={rowVirtualizer.measureElement}
            className={`ListItem ${isScrolling ? 'is-scrolling' : ''}`}
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              height: `${virtualRow.size}px`,
              transform: `translateY(${virtualRow.start}px)`,
              willChange: isScrolling ? 'transform' : undefined
            }}
          >
            {renderItem(items[virtualRow.index])}
          </div>
        ))}
      </div>
    </div>
  );
} 