// Add type declaration for performance.memory
declare global {
    interface Performance {
        memory?: {
            jsHeapSizeLimit: number;
            totalJSHeapSize: number;
            usedJSHeapSize: number;
        };
    }
}

import { performanceMonitor } from '../performance/monitor';
import { optimizeChunkSize } from '../performance/optimizations';
import { logger } from '../logging/config';
import { processInWorker, splitTextForWorkers } from './utils';
import type { StreamProcessorOptions, ProcessingResult } from '../types/worker';

export class StreamProcessor {
    private chunkSize: number;
    private processingQueue: string[] = [];
    private results: ProcessingResult[] = [];
    private isProcessing: boolean = false;
    private onProgressCallback?: (progress: number) => void;

    constructor(options: StreamProcessorOptions = {}) {
        const availableMemory = performance?.memory?.jsHeapSizeLimit || 2147483648; // 2GB default
        this.chunkSize = options.chunkSize || optimizeChunkSize(0, availableMemory);
    }

    async processStream(
        textStream: ReadableStream<string>,
        options: StreamProcessorOptions = {}
    ): Promise<ProcessingResult[]> {
        this.onProgressCallback = options.onProgress;
        const reader = textStream.getReader();
        let processedBytes = 0;

        try {
            while (true) {
                const { done, value } = await reader.read();
                
                if (done) {
                    break;
                }

                processedBytes += value.length;
                await this.queueChunk(value);
                
                if (this.onProgressCallback) {
                    this.onProgressCallback(processedBytes);
                }
            }

            // Process any remaining chunks
            await this.processRemainingChunks();
            return this.results;

        } catch (error) {
            logger.error('Stream processing error', { error });
            throw error;
        } finally {
            reader.releaseLock();
        }
    }

    private async queueChunk(text: string): Promise<void> {
        const chunks = splitTextForWorkers(text, { chunkSize: this.chunkSize });
        this.processingQueue.push(...chunks);

        if (!this.isProcessing) {
            await this.processQueue();
        }
    }

    private async processQueue(): Promise<void> {
        if (this.isProcessing || this.processingQueue.length === 0) {
            return;
        }

        this.isProcessing = true;
        performanceMonitor.startMeasurement('stream-processing');

        try {
            while (this.processingQueue.length > 0) {
                const chunk = this.processingQueue.shift();
                if (!chunk) continue;

                const result = await processInWorker(chunk, {
                    streamProcessing: true,
                    chunkIndex: this.results.length
                });

                this.results.push(result);
            }
        } catch (error) {
            logger.error('Queue processing error', { error });
            throw error;
        } finally {
            this.isProcessing = false;
            performanceMonitor.endMeasurement('stream-processing');
        }
    }

    private async processRemainingChunks(): Promise<void> {
        if (this.processingQueue.length > 0) {
            await this.processQueue();
        }
    }
} 