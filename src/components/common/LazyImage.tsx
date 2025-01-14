import React, { useEffect, useRef, useState } from 'react';
import { performanceMonitor } from '../../performance/monitor';
import { logger } from '../../logging/config';

interface LazyImageProps {
  src: string;
  alt?: string;
  className?: string;
  fallback?: string;
  threshold?: number;
  rootMargin?: string;
  onLoad?: () => void;
  onError?: (error: Error) => void;
  width?: number | string;
  height?: number | string;
  style?: {
    [key: string]: string | number;
  };
}

export const LazyImage = ({
  src,
  fallback = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1 1"%3E%3C/svg%3E',
  threshold = 0.1,
  rootMargin = '50px',
  onLoad,
  onError,
  alt = '',
  className = '',
  ...props
}: LazyImageProps): JSX.Element => {
  const [currentSrc, setCurrentSrc] = useState<string>(fallback);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [hasError, setHasError] = useState<boolean>(false);
  const imgRef = useRef<HTMLImageElement>(null);
  const observerRef = useRef<IntersectionObserver | null>(null);

  useEffect(() => {
    let startTime: number;

    const loadImage = (imageUrl: string): Promise<void> => {
      return new Promise((resolve, reject) => {
        const img = new Image();
        startTime = performance.now();

        img.onload = () => {
          const loadTime = performance.now() - startTime;
          performanceMonitor.trackInteraction('LazyImage', 'load', loadTime);
          logger.debug('Image loaded', { src: imageUrl, loadTime });
          resolve();
        };

        img.onerror = () => {
          const errorTime = performance.now() - startTime;
          performanceMonitor.trackInteraction('LazyImage', 'error', errorTime);
          logger.error('Image load failed', { src: imageUrl });
          reject(new Error(`Failed to load image: ${imageUrl}`));
        };

        img.src = imageUrl;
      });
    };

    const handleIntersection = async (entries: IntersectionObserverEntry[]) => {
      const entry = entries[0];
      if (entry.isIntersecting) {
        try {
          setIsLoading(true);
          await loadImage(src);
          setCurrentSrc(src);
          setIsLoading(false);
          onLoad?.();
        } catch (error) {
          setHasError(true);
          setIsLoading(false);
          onError?.(error as Error);
        } finally {
          observerRef.current?.disconnect();
        }
      }
    };

    if (imgRef.current && !observerRef.current) {
      observerRef.current = new IntersectionObserver(handleIntersection, {
        threshold,
        rootMargin
      });
      observerRef.current.observe(imgRef.current);
    }

    return () => {
      observerRef.current?.disconnect();
    };
  }, [src, threshold, rootMargin, onLoad, onError]);

  return (
    <div className="relative">
      <img
        ref={imgRef}
        src={currentSrc}
        alt={alt}
        className={`transition-opacity duration-300 ${
          isLoading ? 'opacity-0' : 'opacity-100'
        } ${className}`}
        {...props}
      />
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-100">
          <div className="animate-pulse bg-gray-200 w-full h-full" />
        </div>
      )}
      {hasError && (
        <div className="absolute inset-0 flex items-center justify-center bg-red-50 text-red-500">
          <span className="text-sm">Failed to load image</span>
        </div>
      )}
    </div>
  );
}; 