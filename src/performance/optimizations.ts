import { LRUCache } from 'lru-cache';
import { logger } from '../logging/config';

// Memoization cache
const memoCache = new LRUCache<string, any>({
    max: 500, // Maximum number of items
    maxAge: 1000 * 60 * 60 // Items expire after 1 hour
});

// Memoization decorator
export function memoize(target: any, propertyKey: string, descriptor: PropertyDescriptor) {
    const originalMethod = descriptor.value;

    descriptor.value = function (...args: any[]) {
        const key = `${propertyKey}-${JSON.stringify(args)}`;
        
        if (memoCache.has(key)) {
            return memoCache.get(key);
        }

        const result = originalMethod.apply(this, args);
        memoCache.set(key, result);
        return result;
    };

    return descriptor;
}

// Chunk processing optimization
export const optimizeChunkSize = (
    textLength: number,
    availableMemory: number
): number => {
    const baseChunkSize = 50000; // 50KB base size
    const memoryThreshold = 0.8; // 80% memory usage threshold

    // Calculate available memory for processing
    const availableBytes = availableMemory * memoryThreshold;
    
    // Estimate memory needed per character
    const bytesPerChar = 4; // Approximate memory per character
    
    // Calculate optimal chunk size
    const optimalSize = Math.floor(availableBytes / bytesPerChar);
    
    return Math.min(baseChunkSize, optimalSize);
};

// Worker pool optimization
export const optimizeWorkerCount = (): number => {
    const cpuCount = navigator.hardwareConcurrency || 4;
    const memoryLimit = process.memoryUsage().heapTotal;
    const memoryPerWorker = 50 * 1024 * 1024; // 50MB per worker

    const maxWorkersByMemory = Math.floor(memoryLimit / memoryPerWorker);
    return Math.min(cpuCount, maxWorkersByMemory);
};

// Batch processing optimization
export class BatchProcessor {
    private batchSize: number;
    private queue: any[] = [];
    private processing: boolean = false;

    constructor(batchSize: number = 10) {
        this.batchSize = batchSize;
    }

    async add(item: any): Promise<void> {
        this.queue.push(item);
        
        if (!this.processing && this.queue.length >= this.batchSize) {
            await this.processBatch();
        }
    }

    private async processBatch(): Promise<void> {
        if (this.processing || this.queue.length === 0) {
            return;
        }

        this.processing = true;
        const batch = this.queue.splice(0, this.batchSize);

        try {
            await Promise.all(batch.map(item => this.processItem(item)));
        } catch (error) {
            logger.error('Batch processing error', { error });
        } finally {
            this.processing = false;
            
            if (this.queue.length >= this.batchSize) {
                await this.processBatch();
            }
        }
    }

    private async processItem(item: any): Promise<void> {
        // Override this method in subclasses
        throw new Error('processItem method must be implemented');
    }
} 