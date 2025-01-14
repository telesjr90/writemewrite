import React, { useCallback, useEffect, useRef } from 'react';
import { ResizableProps, ResizeHandleProps } from '../../types/ui';

const ResizeHandle: React.FC<ResizeHandleProps> = ({ onMouseDown, className }) => (
  <div
    className={`w-1 hover:bg-primary-500 cursor-col-resize transition-colors ${className ?? ''}`}
    onMouseDown={onMouseDown}
    role="separator"
    aria-orientation="vertical"
  />
);

export const Resizable: React.FC<ResizableProps> = ({
  width,
  minWidth = 200,
  maxWidth = 600,
  onResize,
  onResizeStart,
  onResizeEnd,
  children,
}) => {
  const isDragging = useRef(false);
  const startX = useRef(0);
  const startWidth = useRef(0);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    isDragging.current = true;
    startX.current = e.clientX;
    startWidth.current = width;
    onResizeStart?.();

    // Add cursor styling to body during resize
    document.body.style.cursor = 'col-resize';
    // Prevent text selection during resize
    document.body.style.userSelect = 'none';
  }, [width, onResizeStart]);

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!isDragging.current) return;

    const delta = e.clientX - startX.current;
    const newWidth = Math.min(
      Math.max(startWidth.current + delta, minWidth),
      maxWidth
    );

    onResize?.(newWidth);
  }, [minWidth, maxWidth, onResize]);

  const handleMouseUp = useCallback(() => {
    if (!isDragging.current) return;

    isDragging.current = false;
    onResizeEnd?.();

    // Reset cursor and user-select
    document.body.style.cursor = '';
    document.body.style.userSelect = '';
  }, [onResizeEnd]);

  useEffect(() => {
    if (isDragging.current) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);

      return () => {
        window.removeEventListener('mousemove', handleMouseMove);
        window.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [handleMouseMove, handleMouseUp]);

  return (
    <div
      className="relative flex h-full"
      style={{ width: `${width}px` }}
      role="region"
      aria-label="Resizable panel"
    >
      {children}
      <ResizeHandle
        onMouseDown={handleMouseDown}
        className="absolute right-0 h-full"
      />
    </div>
  );
};
