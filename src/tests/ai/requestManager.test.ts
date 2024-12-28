import { RequestManager } from '../../ai/requestManager';
import type { AIResponse, AIStreamOptions } from '../../types/ai';

describe('RequestManager', () => {
    let requestManager: RequestManager;
    let mockApiClient: {
        streamResponse: jest.Mock;
        onComplete: jest.Mock;
        onError: jest.Mock;
    };
    let completeCallback: (response: AIResponse) => void;
    let errorCallback: (error: Error) => void;

    beforeEach(() => {
        mockApiClient = {
            streamResponse: jest.fn(),
            onComplete: jest.fn(cb => { completeCallback = cb; }),
            onError: jest.fn(cb => { errorCallback = cb; })
        };
        requestManager = new RequestManager(mockApiClient);
    });

    const mockResponse: AIResponse = {
        id: 'test-id',
        created: Date.now(),
        model: 'test-model',
        choices: [{
            text: 'Test response',
            index: 0,
            logprobs: null,
            finish_reason: 'stop'
        }],
        usage: {
            prompt_tokens: 10,
            completion_tokens: 20,
            total_tokens: 30
        }
    };

    it('should process requests in priority order', async () => {
        const lowPriorityPromise = requestManager.enqueue('low priority', {}, 1);
        const highPriorityPromise = requestManager.enqueue('high priority', {}, 2);

        // Simulate successful response for high priority request
        mockApiClient.streamResponse.mockResolvedValueOnce(undefined);
        completeCallback(mockResponse);

        const highPriorityResult = await highPriorityPromise;
        expect(highPriorityResult).toEqual(mockResponse);

        // Simulate successful response for low priority request
        mockApiClient.streamResponse.mockResolvedValueOnce(undefined);
        completeCallback(mockResponse);

        const lowPriorityResult = await lowPriorityPromise;
        expect(lowPriorityResult).toEqual(mockResponse);

        // Verify order of processing
        expect(mockApiClient.streamResponse.mock.calls).toEqual([
            ['high priority', {}],
            ['low priority', {}]
        ]);
    });

    it('should handle API errors', async () => {
        const error = new Error('API Error');
        const promise = requestManager.enqueue('test prompt');

        mockApiClient.streamResponse.mockRejectedValueOnce(error);
        
        await expect(promise).rejects.toThrow('API Error');
    });

    it('should respect rate limits', async () => {
        jest.useFakeTimers();

        // Set up requests
        const requests = Array(60).fill(null).map((_, i) => 
            requestManager.enqueue(`prompt ${i}`)
        );

        // Fast-forward time to process requests
        jest.advanceTimersByTime(60000); // 1 minute

        // Verify that requests were rate limited
        const stats = requestManager.getQueueStats();
        expect(stats.requestsInWindow).toBeLessThanOrEqual(50); // Max requests per minute

        jest.useRealTimers();
    });

    it('should provide accurate queue stats', async () => {
        const promise1 = requestManager.enqueue('prompt 1');
        const promise2 = requestManager.enqueue('prompt 2');

        const stats = requestManager.getQueueStats();
        expect(stats).toEqual({
            queueLength: expect.any(Number),
            requestsInWindow: expect.any(Number),
            isProcessing: expect.any(Boolean)
        });

        // Clean up
        mockApiClient.streamResponse.mockResolvedValue(undefined);
        completeCallback(mockResponse);
        await Promise.all([promise1, promise2]);
    });

    it('should handle concurrent requests', async () => {
        const promises = Array(5).fill(null).map((_, i) => 
            requestManager.enqueue(`prompt ${i}`)
        );

        mockApiClient.streamResponse.mockResolvedValue(undefined);

        // Simulate responses
        promises.forEach(() => completeCallback(mockResponse));

        const results = await Promise.all(promises);
        expect(results).toHaveLength(5);
        results.forEach(result => {
            expect(result).toEqual(mockResponse);
        });
    });

    it('should maintain request order within same priority', async () => {
        const firstPromise = requestManager.enqueue('first', {}, 1);
        const secondPromise = requestManager.enqueue('second', {}, 1);

        mockApiClient.streamResponse.mockResolvedValue(undefined);
        
        // Complete requests in order
        completeCallback(mockResponse);
        completeCallback(mockResponse);

        await Promise.all([firstPromise, secondPromise]);

        expect(mockApiClient.streamResponse.mock.calls).toEqual([
            ['first', {}],
            ['second', {}]
        ]);
    });
}); 