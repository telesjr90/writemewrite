import LRUCache from 'lru-cache';
import { logger } from '../logging/config';
import type { ProcessingResult } from '../types/worker';

interface CacheOptions {
    maxSize?: number;  // Maximum cache size in bytes
    maxAge?: number;   // Maximum age in milliseconds
    updateAgeOnGet?: boolean;
}

export class ResultCache {
    private cache: LRUCache<string, ProcessingResult>;
    private maxSize: number;

    constructor(options: CacheOptions = {}) {
        this.maxSize = options.maxSize || 100 * 1024 * 1024; // 100MB default
        
        this.cache = new LRUCache({
            max: this.calculateMaxItems(),
            maxAge: options.maxAge || 1000 * 60 * 60, // 1 hour default
            updateAgeOnGet: options.updateAgeOnGet ?? true,
            sizeCalculation: (value: ProcessingResult) => this.calculateItemSize(value)
        });
    }

    get(key: string): ProcessingResult | undefined {
        try {
            const result = this.cache.get(key);
            if (result) {
                logger.debug('Cache hit', { key });
                return result;
            }
            logger.debug('Cache miss', { key });
            return undefined;
        } catch (error) {
            logger.error('Cache get error', { error, key });
            return undefined;
        }
    }

    set(key: string, value: ProcessingResult): void {
        try {
            this.cache.set(key, value);
            logger.debug('Cache set', { key, size: this.calculateItemSize(value) });
        } catch (error) {
            logger.error('Cache set error', { error, key });
        }
    }

    has(key: string): boolean {
        return this.cache.has(key);
    }

    delete(key: string): void {
        this.cache.delete(key);
    }

    clear(): void {
        this.cache.clear();
    }

    getStats(): { size: number; itemCount: number; hitRate: number } {
        return {
            size: this.getCurrentSize(),
            itemCount: this.cache.size,
            hitRate: this.cache.size > 0 ? this.cache.hits / (this.cache.hits + this.cache.misses) : 0
        };
    }

    private calculateMaxItems(): number {
        // Estimate average item size as 10KB
        const averageItemSize = 10 * 1024;
        return Math.floor(this.maxSize / averageItemSize);
    }

    private calculateItemSize(value: ProcessingResult): number {
        try {
            // Approximate size calculation based on JSON stringification
            return JSON.stringify(value).length * 2; // Unicode characters are 2 bytes
        } catch (error) {
            logger.error('Size calculation error', { error });
            return 1000; // Default size if calculation fails
        }
    }

    private getCurrentSize(): number {
        let totalSize = 0;
        for (const [, value] of this.cache.entries()) {
            totalSize += this.calculateItemSize(value);
        }
        return totalSize;
    }
} 