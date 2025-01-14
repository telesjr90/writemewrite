import React, { useCallback, useEffect, useRef } from 'react';

interface ResizeHandleProps {
  direction: 'horizontal' | 'vertical';
  onResize: (delta: number) => void;
  minSize?: number;
  maxSize?: number;
}

export const ResizeHandle: React.FC<ResizeHandleProps> = ({
  direction,
  onResize,
  minSize = 200,
  maxSize = 800
}) => {
  const handleRef = useRef<HTMLDivElement>(null);
  const isDraggingRef = useRef(false);
  const startPosRef = useRef(0);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    isDraggingRef.current = true;
    startPosRef.current = direction === 'horizontal' ? e.clientX : e.clientY;
    e.preventDefault();
  }, [direction]);

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!isDraggingRef.current) return;

    const currentPos = direction === 'horizontal' ? e.clientX : e.clientY;
    const delta = currentPos - startPosRef.current;

    if (handleRef.current) {
      const parentElement = handleRef.current.parentElement;
      if (parentElement) {
        const currentSize = direction === 'horizontal'
          ? parentElement.offsetWidth
          : parentElement.offsetHeight;

        const newSize = currentSize + delta;
        if (newSize >= minSize && newSize <= maxSize) {
          onResize(delta);
          startPosRef.current = currentPos;
        }
      }
    }
  }, [direction, onResize, minSize, maxSize]);

  const handleMouseUp = useCallback(() => {
    isDraggingRef.current = false;
  }, []);

  useEffect(() => {
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [handleMouseMove, handleMouseUp]);

  return (
    <div
      ref={handleRef}
      className={`resize-handle ${direction}`}
      onMouseDown={handleMouseDown}
      title="Drag to resize"
    >
      <div className="handle-icon">
        {direction === 'horizontal' ? '⋮' : '⋯'}
      </div>
    </div>
  );
};
