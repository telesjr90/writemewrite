import React, { useRef, useEffect, useState, Component } from 'react';
import { performanceMonitor } from '../../performance/monitor';
import { logger } from '../../logging/config';
import { Loader2 } from 'lucide-react/dist/cjs';

interface WithLazyLoadingOptions {
  threshold?: number;
  rootMargin?: string;
  fallback?: React.ReactNode;
  measurementId?: string;
}

export function withLazyLoading<P extends object>(
  WrappedComponent: React.ComponentClass<P> | React.FunctionComponent<P>,
  options: WithLazyLoadingOptions = {}
): React.FunctionComponent<P> {
  const {
    threshold = 0.1,
    rootMargin = '50px',
    fallback = (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-6 h-6 text-blue-500 animate-spin" />
      </div>
    ),
    measurementId = `lazy-component-${WrappedComponent.displayName || WrappedComponent.name}`
  } = options;

  return function LazyLoadedComponent(props: P): JSX.Element {
    const containerRef = useRef<HTMLDivElement>(null);
    const [shouldRender, setShouldRender] = useState(false);
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting && !shouldRender) {
              performanceMonitor.startMeasurement(measurementId);
              setShouldRender(true);
              observer.unobserve(entry.target);
            }
          });
        },
        {
          threshold,
          rootMargin
        }
      );

      if (containerRef.current) {
        observer.observe(containerRef.current);
      }

      return () => {
        observer.disconnect();
      };
    }, [shouldRender]);

    useEffect(() => {
      if (shouldRender) {
        const timer = requestAnimationFrame(() => {
          setIsVisible(true);
          performanceMonitor.endMeasurement(measurementId);
          
          const metrics = performanceMonitor.getMetrics();
          const lastMetric = metrics[metrics.length - 1];
          
          logger.debug('Component loaded', {
            component: WrappedComponent.displayName || WrappedComponent.name,
            loadTime: lastMetric?.duration
          });
        });

        return () => cancelAnimationFrame(timer);
      }
    }, [shouldRender]);

    return (
      <div ref={containerRef}>
        <div
          className={`transition-opacity duration-300 ${
            isVisible ? 'opacity-100' : 'opacity-0'
          }`}
        >
          {shouldRender ? <WrappedComponent {...props} /> : fallback}
        </div>
      </div>
    );
  };
} 