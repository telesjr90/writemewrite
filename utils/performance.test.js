"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const performance_1 = require("./performance");
describe('Performance Monitor', () => {
    beforeEach(() => {
        performance_1.performanceMonitor.clearOldMetrics();
    });
    it('measures API call duration', async () => {
        const mockApiCall = async () => {
            await new Promise(resolve => setTimeout(resolve, 100));
            return 'result';
        };
        const result = await performance_1.performanceMonitor.measureAPICall('test', mockApiCall);
        const metrics = performance_1.performanceMonitor.getMetrics();
        expect(result).toBe('result');
        expect(metrics.apiLatency).toBeGreaterThan(0);
    });
    it('measures component render time', () => {
        performance_1.performanceMonitor.measureRender('TestComponent', 50);
        const metrics = performance_1.performanceMonitor.getMetrics();
        expect(metrics.renderTime).toBe(50);
    });
    it('tracks memory usage', () => {
        const metrics = performance_1.performanceMonitor.getMetrics();
        expect(metrics.memoryUsage).toBeGreaterThanOrEqual(0);
    });
});
