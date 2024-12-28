import { logger } from '../logging/config';

interface PerformanceMetrics {
  fps: number;
  memory: {
    usedJSHeapSize: number;
    jsHeapSizeLimit: number;
  };
  timing: {
    fcp: number;
    lcp: number;
    fid: number;
    cls: number;
  };
  interactions: Record<string, {
    count: number;
    totalDuration: number;
    averageDuration: number;
    fastest: number;
    slowest: number;
  }>;
}

interface FirstInputEntry extends PerformanceEntry {
  processingStart: number;
  startTime: number;
}

class PerformanceMonitor {
  private metrics: PerformanceMetrics = {
    fps: 60,
    memory: {
      usedJSHeapSize: 0,
      jsHeapSizeLimit: 0
    },
    timing: {
      fcp: 0,
      lcp: 0,
      fid: 0,
      cls: 0
    },
    interactions: {}
  };

  private frameCount = 0;
  private lastFrameTime = performance.now();
  private observers: PerformanceObserver[] = [];

  constructor() {
    this.initializeObservers();
    this.startMonitoring();
  }

  private initializeObservers() {
    // Observe paint timing
    const paintObserver = new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        if (entry.name === 'first-contentful-paint') {
          this.metrics.timing.fcp = entry.startTime;
        }
      }
    });
    paintObserver.observe({ entryTypes: ['paint'] });
    this.observers.push(paintObserver);

    // Observe largest contentful paint
    const lcpObserver = new PerformanceObserver((list) => {
      const entries = list.getEntries();
      const lastEntry = entries[entries.length - 1];
      this.metrics.timing.lcp = lastEntry.startTime;
    });
    lcpObserver.observe({ entryTypes: ['largest-contentful-paint'] });
    this.observers.push(lcpObserver);

    // Observe first input delay
    const fidObserver = new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        const firstInput = entry as FirstInputEntry;
        this.metrics.timing.fid = firstInput.processingStart - firstInput.startTime;
      }
    });
    fidObserver.observe({ entryTypes: ['first-input'] });
    this.observers.push(fidObserver);

    // Observe layout shifts
    const clsObserver = new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        this.metrics.timing.cls += (entry as any).value;
      }
    });
    clsObserver.observe({ entryTypes: ['layout-shift'] });
    this.observers.push(clsObserver);
  }

  private startMonitoring() {
    // Monitor FPS
    const measureFPS = () => {
      const now = performance.now();
      const elapsed = now - this.lastFrameTime;

      if (elapsed >= 1000) {
        this.metrics.fps = Math.round((this.frameCount * 1000) / elapsed);
        this.frameCount = 0;
        this.lastFrameTime = now;
      }

      this.frameCount++;
      requestAnimationFrame(measureFPS);
    };
    requestAnimationFrame(measureFPS);

    // Monitor memory
    setInterval(() => {
      if (performance.memory) {
        this.metrics.memory = {
          usedJSHeapSize: (performance as any).memory.usedJSHeapSize,
          jsHeapSizeLimit: (performance as any).memory.jsHeapSizeLimit
        };
      }
    }, 1000);
  }

  public trackInteraction(componentName: string, name: string, duration: number) {
    const key = `${componentName}:${name}`;
    const interaction = this.metrics.interactions[key] || {
      count: 0,
      totalDuration: 0,
      averageDuration: 0,
      fastest: Infinity,
      slowest: 0
    };

    interaction.count++;
    interaction.totalDuration += duration;
    interaction.averageDuration = interaction.totalDuration / interaction.count;
    interaction.fastest = Math.min(interaction.fastest, duration);
    interaction.slowest = Math.max(interaction.slowest, duration);

    this.metrics.interactions[key] = interaction;
  }

  public getMetrics(): PerformanceMetrics {
    return { ...this.metrics };
  }

  public cleanup() {
    this.observers.forEach(observer => observer.disconnect());
  }
}

export const performanceMonitor = new PerformanceMonitor(); 