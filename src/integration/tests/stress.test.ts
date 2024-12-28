import { AnalysisService } from '../analysisService';
import { performance } from 'perf_hooks';

describe('Stress Tests', () => {
    let analysisService: AnalysisService;

    beforeEach(() => {
        analysisService = new AnalysisService();
    });

    test('should handle concurrent requests', async () => {
        const concurrentRequests = 10;
        const start = performance.now();

        const results = await Promise.all(
            Array(concurrentRequests).fill(null).map((_, i) =>
                analysisService.performIntegratedAnalysis(`Test text ${i}`)
            )
        );

        const duration = performance.now() - start;
        
        expect(results).toHaveLength(concurrentRequests);
        expect(duration).toBeLessThan(5000); // 5 second limit
        results.forEach(result => {
            expect(result.dramatica).toBeDefined();
            expect(result.characters).toBeDefined();
        });
    });

    test('should maintain accuracy under load', async () => {
        const text = 'Complex analysis text with multiple characters and plot points';
        const iterations = 5;

        const results = await Promise.all(
            Array(iterations).fill(null).map(() =>
                analysisService.performIntegratedAnalysis(text)
            )
        );

        // Compare all results for consistency
        const firstResult = results[0];
        results.slice(1).forEach(result => {
            expect(result.dramatica).toEqual(firstResult.dramatica);
            expect(result.characters).toEqual(firstResult.characters);
        });
    });
}); 