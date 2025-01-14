interface CacheOptions {
    maxAge?: number;
    maxSize?: number;
}

interface CacheEntry<T> {
    value: T;
    timestamp: number;
    size: number;
}

export class Cache<T> {
    private cache: Map<string, CacheEntry<T>>;
    private maxAge: number;
    private maxSize: number;
    private currentSize: number;

    constructor(options: CacheOptions = {}) {
        this.cache = new Map();
        this.maxAge = options.maxAge || 5 * 60 * 1000; // 5 minutes default
        this.maxSize = options.maxSize || 100; // 100 entries default
        this.currentSize = 0;
    }

    set(key: string, value: T): void {
        const entry: CacheEntry<T> = {
            value,
            timestamp: Date.now(),
            size: this.calculateSize(value)
        };

        // Remove oldest entries if we exceed maxSize
        while (this.currentSize + entry.size > this.maxSize) {
            const oldestKey = this.findOldestEntry();
            if (!oldestKey) break;
            this.delete(oldestKey);
        }

        this.cache.set(key, entry);
        this.currentSize += entry.size;
    }

    get<R = T>(key: string): R | null {
        const entry = this.cache.get(key);
        
        if (!entry) return null;

        // Check if entry has expired
        if (Date.now() - entry.timestamp > this.maxAge) {
            this.delete(key);
            return null;
        }

        // Safe type assertion since R defaults to T
        return entry.value as unknown as R;
    }

    private delete(key: string): void {
        const entry = this.cache.get(key);
        if (entry) {
            this.currentSize -= entry.size;
            this.cache.delete(key);
        }
    }

    private calculateSize(value: T): number {
        return JSON.stringify(value).length;
    }

    private findOldestEntry(): string | null {
        let oldestKey: string | null = null;
        let oldestTime = Infinity;

        for (const [key, entry] of this.cache.entries()) {
            if (entry.timestamp < oldestTime) {
                oldestTime = entry.timestamp;
                oldestKey = key;
            }
        }

        return oldestKey;
    }

    clear(): void {
        this.cache.clear();
        this.currentSize = 0;
    }
}

// Create default caches for different purposes
export const narrativeCache = new Cache<any>({ maxSize: 50, maxAge: 30 * 60 * 1000 }); // 30 minutes
export const userCache = new Cache<any>({ maxSize: 100, maxAge: 60 * 60 * 1000 }); // 1 hour 

export const cacheService = {
    get: async <T>(key: string): Promise<T | null> => {
        try {
            const value = localStorage.getItem(key);
            if (!value) return null;
            return JSON.parse(value) as T;
        } catch (error) {
            console.error('Cache read error:', error);
            return null;
        }
    },
    set: async <T>(key: string, value: T): Promise<void> => {
        try {
            localStorage.setItem(key, JSON.stringify(value));
        } catch (error) {
            console.error('Cache write error:', error);
        }
    },
    remove: async (key: string): Promise<void> => {
        try {
            localStorage.removeItem(key);
        } catch (error) {
            console.error('Cache delete error:', error);
        }
    },
    clear: async (): Promise<void> => {
        try {
            localStorage.clear();
        } catch (error) {
            console.error('Cache clear error:', error);
        }
    }
};