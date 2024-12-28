import { logger } from '../logging/config';
import { performanceMonitor } from '../performance/monitor';
import LRUCache from 'lru-cache';

interface CacheOptions {
    maxSize: number;
    maxAge?: number;
    updateAgeOnGet?: boolean;
    predictiveCaching?: boolean;
}

interface CacheStats {
    hits: number;
    misses: number;
    size: number;
    hitRate: number;
    memoryUsage: number;
    predictiveHits?: number;
}

interface CacheLevel {
    name: string;
    cache: LRUCache<string, any>;
    options: CacheOptions;
    stats: CacheStats;
    accessPatterns: Map<string, number>;
}

interface CacheEntry {
    key: string;
    value: unknown;
}

export class MultiLevelCache {
    private levels: CacheLevel[];
    private evictionCallbacks: Map<string, (key: string, value: any) => void>;
    private predictiveCache: Map<string, Set<string>>;
    private readonly PREDICTION_THRESHOLD = 0.7;

    constructor() {
        this.levels = [
            this.createLevel('memory', {
                maxSize: 100 * 1024 * 1024, // 100MB
                maxAge: 5 * 60 * 1000, // 5 minutes
                updateAgeOnGet: true,
                predictiveCaching: true
            }),
            this.createLevel('persistent', {
                maxSize: 500 * 1024 * 1024, // 500MB
                maxAge: 60 * 60 * 1000, // 1 hour
                updateAgeOnGet: false,
                predictiveCaching: false
            })
        ];
        this.evictionCallbacks = new Map();
        this.predictiveCache = new Map();

        // Start memory monitoring
        this.startMemoryMonitoring();
    }

    private createLevel(name: string, options: CacheOptions): CacheLevel {
        return {
            name,
            options,
            cache: new LRUCache<string, any>({
                max: options.maxSize,
                maxAge: options.maxAge,
                updateAgeOnGet: options.updateAgeOnGet,
                dispose: (key: string, value: unknown) => this.handleEviction(name, key, value),
                sizeCalculation: (value: unknown) => this.calculateSize(value)
            }),
            stats: {
                hits: 0,
                misses: 0,
                size: 0,
                hitRate: 0,
                memoryUsage: 0,
                predictiveHits: 0
            },
            accessPatterns: new Map()
        };
    }

    private calculateSize(value: unknown): number {
        if (typeof value === 'string') {
            return value.length * 2; // UTF-16
        }
        if (value instanceof ArrayBuffer) {
            return value.byteLength;
        }
        if (Array.isArray(value)) {
            return value.reduce((size, item) => size + this.calculateSize(item), 0);
        }
        if (typeof value === 'object' && value !== null) {
            return Object.entries(value).reduce((size, [key, val]) => 
                size + key.length * 2 + this.calculateSize(val), 0);
        }
        return 8; // Default size for primitives
    }

    private startMemoryMonitoring(): void {
        setInterval(() => {
            for (const level of this.levels) {
                const entries = Array.from(level.cache.entries()) as Array<[string, unknown]>;
                const memoryUsage = entries.reduce((total: number, [key, value]: [string, unknown]) => {
                    return total + key.length * 2 + this.calculateSize(value);
                }, 0);
                
                level.stats.memoryUsage = memoryUsage;

                if (memoryUsage > level.options.maxSize * 0.9) { // 90% threshold
                    this.triggerMemoryOptimization(level);
                }
            }
        }, 60000); // Check every minute
    }

    private triggerMemoryOptimization(level: CacheLevel): void {
        logger.info(`Optimizing memory for cache level: ${level.name}`);
        
        // Remove least accessed items first
        const entries = Array.from(level.accessPatterns.entries())
            .sort(([, a], [, b]) => a - b);
        
        let freedMemory = 0;
        const targetFreed = level.stats.memoryUsage * 0.2; // Free up 20%

        for (const [key] of entries) {
            if (freedMemory >= targetFreed) break;
            
            const value = level.cache.get(key);
            if (value) {
                freedMemory += this.calculateSize(value);
                level.cache.delete(key);
                level.accessPatterns.delete(key);
            }
        }

        logger.info(`Memory optimization complete`, {
            levelName: level.name,
            freedMemory,
            currentUsage: level.stats.memoryUsage - freedMemory
        });
    }

    async get<T>(key: string): Promise<T | undefined> {
        const measurementId = `cache-get-${key}`;
        performanceMonitor.startMeasurement(measurementId);

        try {
            // Try each cache level in order
            for (const level of this.levels) {
                const value = level.cache.get(key) as T;
                if (value !== undefined) {
                    level.stats.hits++;
                    this.updateAccessPattern(level, key);
                    this.updateHitRate(level);
                    
                    if (level.options.predictiveCaching) {
                        this.updatePredictiveCache(key);
                        await this.prefetchRelated(key);
                    }

                    logger.debug(`Cache hit at ${level.name}`, {
                        key,
                        hitRate: level.stats.hitRate,
                        predictiveHits: level.stats.predictiveHits
                    });
                    return value;
                }
                level.stats.misses++;
                this.updateHitRate(level);
            }

            logger.debug('Cache miss for key', { key });
            return undefined;

        } catch (error) {
            logger.error('Cache get error', { error, key });
            throw error;
        } finally {
            performanceMonitor.endMeasurement(measurementId);
        }
    }

    private updateAccessPattern(level: CacheLevel, key: string): void {
        const count = (level.accessPatterns.get(key) || 0) + 1;
        level.accessPatterns.set(key, count);
    }

    private updatePredictiveCache(key: string): void {
        // Get or create the set of related keys
        let relatedKeys = this.predictiveCache.get(key);
        if (!relatedKeys) {
            relatedKeys = new Set();
            this.predictiveCache.set(key, relatedKeys);
        }

        // Add recently accessed keys as related
        const recentKeys = Array.from(this.levels[0].accessPatterns.entries())
            .sort(([, a], [, b]) => b - a)
            .slice(0, 5)
            .map(([k]) => k);

        recentKeys.forEach(k => {
            if (k !== key) {
                relatedKeys!.add(k);
            }
        });
    }

    private async prefetchRelated(key: string): Promise<void> {
        const relatedKeys = this.predictiveCache.get(key);
        if (!relatedKeys) return;

        // Prefetch related keys that aren't in memory cache
        const memoryCache = this.levels[0].cache;
        const persistentCache = this.levels[1].cache;

        for (const relatedKey of relatedKeys) {
            if (!memoryCache.has(relatedKey) && persistentCache.has(relatedKey)) {
                const value = persistentCache.get(relatedKey);
                if (value !== undefined) {
                    await this.set(relatedKey, value, {
                        maxAge: this.levels[0].options.maxAge
                    });
                    this.levels[0].stats.predictiveHits = 
                        (this.levels[0].stats.predictiveHits || 0) + 1;
                }
            }
        }
    }

    async set(key: string, value: any, options?: Partial<CacheOptions>): Promise<void> {
        const measurementId = `cache-set-${key}`;
        performanceMonitor.startMeasurement(measurementId);

        try {
            // Set in all cache levels
            for (const level of this.levels) {
                const levelOptions = {
                    ...level.options,
                    ...options
                };

                level.cache.set(key, value, {
                    maxAge: levelOptions.maxAge
                });

                level.stats.size = level.cache.length;
                
                logger.debug(`Cache set at ${level.name}`, {
                    key,
                    size: level.stats.size
                });
            }

        } catch (error) {
            logger.error('Cache set error', { error, key });
            throw error;
        } finally {
            performanceMonitor.endMeasurement(measurementId);
        }
    }

    async delete(key: string): Promise<void> {
        const measurementId = `cache-delete-${key}`;
        performanceMonitor.startMeasurement(measurementId);

        try {
            // Delete from all cache levels
            for (const level of this.levels) {
                level.cache.delete(key);
                level.stats.size = level.cache.length;
                
                logger.debug(`Cache delete at ${level.name}`, {
                    key,
                    size: level.stats.size
                });
            }

        } catch (error) {
            logger.error('Cache delete error', { error, key });
            throw error;
        } finally {
            performanceMonitor.endMeasurement(measurementId);
        }
    }

    async clear(): Promise<void> {
        const measurementId = 'cache-clear';
        performanceMonitor.startMeasurement(measurementId);

        try {
            // Clear all cache levels
            for (const level of this.levels) {
                level.cache.clear();
                level.stats = {
                    hits: 0,
                    misses: 0,
                    size: 0,
                    hitRate: 0,
                    memoryUsage: 0,
                    predictiveHits: 0
                };
                
                logger.debug(`Cache cleared at ${level.name}`);
            }

        } catch (error) {
            logger.error('Cache clear error', { error });
            throw error;
        } finally {
            performanceMonitor.endMeasurement(measurementId);
        }
    }

    onEviction(levelName: string, callback: (key: string, value: any) => void): void {
        this.evictionCallbacks.set(levelName, callback);
    }

    private handleEviction(levelName: string, key: string, value: any): void {
        const callback = this.evictionCallbacks.get(levelName);
        if (callback) {
            try {
                callback(key, value);
            } catch (error) {
                logger.error('Cache eviction callback error', {
                    error,
                    levelName,
                    key
                });
            }
        }
    }

    private updateHitRate(level: CacheLevel): void {
        const total = level.stats.hits + level.stats.misses;
        level.stats.hitRate = total > 0 ? level.stats.hits / total : 0;
    }

    getStats(): Map<string, CacheStats> {
        const stats = new Map<string, CacheStats>();
        this.levels.forEach(level => {
            stats.set(level.name, { ...level.stats });
        });
        return stats;
    }

    getLevelNames(): string[] {
        return this.levels.map(level => level.name);
    }
} 