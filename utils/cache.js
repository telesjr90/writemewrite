"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.cacheService = exports.userCache = exports.narrativeCache = exports.Cache = void 0;
class Cache {
    constructor(options = {}) {
        this.cache = new Map();
        this.maxAge = options.maxAge || 5 * 60 * 1000; // 5 minutes default
        this.maxSize = options.maxSize || 100; // 100 entries default
        this.currentSize = 0;
    }
    set(key, value) {
        const entry = {
            value,
            timestamp: Date.now(),
            size: this.calculateSize(value)
        };
        // Remove oldest entries if we exceed maxSize
        while (this.currentSize + entry.size > this.maxSize) {
            const oldestKey = this.findOldestEntry();
            if (!oldestKey)
                break;
            this.delete(oldestKey);
        }
        this.cache.set(key, entry);
        this.currentSize += entry.size;
    }
    get(key) {
        const entry = this.cache.get(key);
        if (!entry)
            return null;
        // Check if entry has expired
        if (Date.now() - entry.timestamp > this.maxAge) {
            this.delete(key);
            return null;
        }
        // Safe type assertion since R defaults to T
        return entry.value;
    }
    delete(key) {
        const entry = this.cache.get(key);
        if (entry) {
            this.currentSize -= entry.size;
            this.cache.delete(key);
        }
    }
    calculateSize(value) {
        return JSON.stringify(value).length;
    }
    findOldestEntry() {
        let oldestKey = null;
        let oldestTime = Infinity;
        for (const [key, entry] of this.cache.entries()) {
            if (entry.timestamp < oldestTime) {
                oldestTime = entry.timestamp;
                oldestKey = key;
            }
        }
        return oldestKey;
    }
    clear() {
        this.cache.clear();
        this.currentSize = 0;
    }
}
exports.Cache = Cache;
// Create default caches for different purposes
exports.narrativeCache = new Cache({ maxSize: 50, maxAge: 30 * 60 * 1000 }); // 30 minutes
exports.userCache = new Cache({ maxSize: 100, maxAge: 60 * 60 * 1000 }); // 1 hour 
exports.cacheService = {
    get: async (key) => {
        try {
            const value = localStorage.getItem(key);
            if (!value)
                return null;
            return JSON.parse(value);
        }
        catch (error) {
            console.error('Cache read error:', error);
            return null;
        }
    },
    set: async (key, value) => {
        try {
            localStorage.setItem(key, JSON.stringify(value));
        }
        catch (error) {
            console.error('Cache write error:', error);
        }
    },
    remove: async (key) => {
        try {
            localStorage.removeItem(key);
        }
        catch (error) {
            console.error('Cache delete error:', error);
        }
    },
    clear: async () => {
        try {
            localStorage.clear();
        }
        catch (error) {
            console.error('Cache clear error:', error);
        }
    }
};
