export class PerformanceMonitor {
    private static instance: PerformanceMonitor;
    private metrics: Map<string, PerformanceMetric>;

    private constructor() {
        this.metrics = new Map();
    }

    static getInstance(): PerformanceMonitor {
        if (!PerformanceMonitor.instance) {
            PerformanceMonitor.instance = new PerformanceMonitor();
        }
        return PerformanceMonitor.instance;
    }

    startMeasurement(key: string): void {
        this.metrics.set(key, {
            startTime: performance.now(),
            endTime: null,
            duration: null
        });
    }

    endMeasurement(key: string): number {
        const metric = this.metrics.get(key);
        if (!metric) throw new Error(`No measurement found for key: ${key}`);

        metric.endTime = performance.now();
        metric.duration = metric.endTime - metric.startTime;

        return metric.duration;
    }

    getMetrics(): Map<string, PerformanceMetric> {
        return new Map(this.metrics);
    }

    clearMetrics(): void {
        this.metrics.clear();
    }
}

// Usage example
const monitor = PerformanceMonitor.getInstance();
monitor.startMeasurement('analysis');
// ... perform analysis
const duration = monitor.endMeasurement('analysis');
console.log(`Analysis took ${duration}ms`); 