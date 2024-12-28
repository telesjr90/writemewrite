"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const analysisService_1 = require("../analysisService");
const perf_hooks_1 = require("perf_hooks");
describe('Performance Tests', () => {
    let analysisService;
    beforeEach(() => {
        analysisService = new analysisService_1.AnalysisService();
    });
    test('should complete analysis within time limit', async () => {
        const start = perf_hooks_1.performance.now();
        await analysisService.performIntegratedAnalysis('Sample text for performance testing');
        const duration = perf_hooks_1.performance.now() - start;
        expect(duration).toBeLessThan(1000); // 1 second limit
    });
    test('should handle large text input', async () => {
        const largeText = 'A'.repeat(50000); // 50KB text
        const start = perf_hooks_1.performance.now();
        const result = await analysisService.performIntegratedAnalysis(largeText);
        const duration = perf_hooks_1.performance.now() - start;
        expect(duration).toBeLessThan(5000); // 5 second limit
        expect(result.metadata.processingTime).toBeLessThan(5000);
    });
    test('should maintain memory usage', async () => {
        const initialMemory = process.memoryUsage().heapUsed;
        await Promise.all(Array(10).fill(null).map(() => analysisService.performIntegratedAnalysis('Test text')));
        const finalMemory = process.memoryUsage().heapUsed;
        const memoryIncrease = finalMemory - initialMemory;
        expect(memoryIncrease).toBeLessThan(50 * 1024 * 1024); // 50MB limit
    });
});
