"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BatchProcessor = exports.optimizeWorkerCount = exports.optimizeChunkSize = void 0;
exports.memoize = memoize;
const lru_cache_1 = require("lru-cache");
const config_1 = require("../logging/config");
// Memoization cache
const memoCache = new lru_cache_1.LRUCache({
    max: 500, // Maximum number of items
    maxAge: 1000 * 60 * 60 // Items expire after 1 hour
});
// Memoization decorator
function memoize(target, propertyKey, descriptor) {
    const originalMethod = descriptor.value;
    descriptor.value = function (...args) {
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
const optimizeChunkSize = (textLength, availableMemory) => {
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
exports.optimizeChunkSize = optimizeChunkSize;
// Worker pool optimization
const optimizeWorkerCount = () => {
    const cpuCount = navigator.hardwareConcurrency || 4;
    const memoryLimit = process.memoryUsage().heapTotal;
    const memoryPerWorker = 50 * 1024 * 1024; // 50MB per worker
    const maxWorkersByMemory = Math.floor(memoryLimit / memoryPerWorker);
    return Math.min(cpuCount, maxWorkersByMemory);
};
exports.optimizeWorkerCount = optimizeWorkerCount;
// Batch processing optimization
class BatchProcessor {
    constructor(batchSize = 10) {
        this.queue = [];
        this.processing = false;
        this.batchSize = batchSize;
    }
    async add(item) {
        this.queue.push(item);
        if (!this.processing && this.queue.length >= this.batchSize) {
            await this.processBatch();
        }
    }
    async processBatch() {
        if (this.processing || this.queue.length === 0) {
            return;
        }
        this.processing = true;
        const batch = this.queue.splice(0, this.batchSize);
        try {
            await Promise.all(batch.map(item => this.processItem(item)));
        }
        catch (error) {
            config_1.logger.error('Batch processing error', { error });
        }
        finally {
            this.processing = false;
            if (this.queue.length >= this.batchSize) {
                await this.processBatch();
            }
        }
    }
    async processItem(item) {
        // Override this method in subclasses
        throw new Error('processItem method must be implemented');
    }
}
exports.BatchProcessor = BatchProcessor;
