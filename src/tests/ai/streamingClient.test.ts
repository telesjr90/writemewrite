import { StreamingClient } from '../../ai/streamingClient';
import type { AIResponse } from '../../types/ai';

describe('StreamingClient', () => {
    let client: StreamingClient;
    let mockFetch: jest.Mock;
    const mockApiKey = 'test-api-key';
    const mockBaseUrl = 'https://api.example.com';

    beforeEach(() => {
        // Mock the global fetch function
        mockFetch = jest.fn();
        global.fetch = mockFetch;
        
        client = new StreamingClient(mockBaseUrl, mockApiKey);
    });

    afterEach(() => {
        jest.resetAllMocks();
    });

    it('should stream response successfully', async () => {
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

        const mockStream = new ReadableStream({
            start(controller) {
                controller.enqueue(new TextEncoder().encode(JSON.stringify(mockResponse)));
                controller.close();
            }
        });

        mockFetch.mockResolvedValueOnce({
            ok: true,
            body: mockStream,
            statusText: 'OK'
        });

        const onDataSpy = jest.fn();
        const onCompleteSpy = jest.fn();
        const onErrorSpy = jest.fn();

        client.onData(onDataSpy);
        client.onComplete(onCompleteSpy);
        client.onError(onErrorSpy);

        await client.streamResponse('Test prompt');

        expect(mockFetch).toHaveBeenCalledWith(
            `${mockBaseUrl}/stream`,
            expect.objectContaining({
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${mockApiKey}`
                },
                body: expect.any(String)
            })
        );

        expect(onDataSpy).toHaveBeenCalled();
        expect(onCompleteSpy).toHaveBeenCalledWith(mockResponse);
        expect(onErrorSpy).not.toHaveBeenCalled();
    });

    it('should handle API errors', async () => {
        mockFetch.mockResolvedValueOnce({
            ok: false,
            statusText: 'Bad Request'
        });

        const onErrorSpy = jest.fn();
        client.onError(onErrorSpy);

        await client.streamResponse('Test prompt');

        expect(onErrorSpy).toHaveBeenCalledWith(
            expect.objectContaining({
                message: expect.stringContaining('API error')
            })
        );
    });

    it('should handle missing response body', async () => {
        mockFetch.mockResolvedValueOnce({
            ok: true,
            body: null,
            statusText: 'OK'
        });

        const onErrorSpy = jest.fn();
        client.onError(onErrorSpy);

        await client.streamResponse('Test prompt');

        expect(onErrorSpy).toHaveBeenCalledWith(
            expect.objectContaining({
                message: 'No response body received'
            })
        );
    });

    it('should handle abort', async () => {
        const mockStream = new ReadableStream({
            start(controller) {
                // Simulate long-running stream
                setTimeout(() => {
                    controller.enqueue(new TextEncoder().encode('chunk'));
                    controller.close();
                }, 1000);
            }
        });

        mockFetch.mockResolvedValueOnce({
            ok: true,
            body: mockStream,
            statusText: 'OK'
        });

        const streamPromise = client.streamResponse('Test prompt');
        client.abort();

        await expect(streamPromise).rejects.toThrow('AbortError');
    });

    it('should handle parsing errors', async () => {
        const mockStream = new ReadableStream({
            start(controller) {
                controller.enqueue(new TextEncoder().encode('invalid json'));
                controller.close();
            }
        });

        mockFetch.mockResolvedValueOnce({
            ok: true,
            body: mockStream,
            statusText: 'OK'
        });

        const onErrorSpy = jest.fn();
        client.onError(onErrorSpy);

        await client.streamResponse('Test prompt');

        expect(onErrorSpy).toHaveBeenCalledWith(
            expect.objectContaining({
                message: expect.stringContaining('JSON')
            })
        );
    });
}); 