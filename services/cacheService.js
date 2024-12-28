"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createCachedAPIService = exports.RequestCache = void 0;
class RequestCache {
    constructor() {
        this.TTL = 1000 * 60 * 5; // 5 minutes
        this.cache = new Map();
    }
    static getInstance() {
        if (!RequestCache.instance) {
            RequestCache.instance = new RequestCache();
        }
        return RequestCache.instance;
    }
    async getCachedResponse(key) {
        const entry = this.cache.get(key);
        if (!entry)
            return null;
        if (Date.now() - entry.timestamp > this.TTL) {
            this.cache.delete(key);
            return null;
        }
        return entry.data;
    }
    setCachedResponse(key, data) {
        this.cache.set(key, {
            data,
            timestamp: Date.now()
        });
    }
    clearExpiredEntries() {
        const now = Date.now();
        for (const [key, entry] of this.cache.entries()) {
            if (now - entry.timestamp > this.TTL) {
                this.cache.delete(key);
            }
        }
    }
}
exports.RequestCache = RequestCache;
// Enhanced API Service with caching
const createCachedAPIService = (baseService) => {
    return class CachedAPIService extends baseService {
        constructor() {
            super();
            this.cache = RequestCache.getInstance();
        }
        async dramaticaAnalysis(data) {
            const cacheKey = JSON.stringify(data);
            const cachedResponse = await this.cache.getCachedResponse(cacheKey);
            if (cachedResponse) {
                return cachedResponse;
            }
            const response = await super.dramaticaAnalysis(data);
            this.cache.setCachedResponse(cacheKey, response);
            return response;
        }
    };
};
exports.createCachedAPIService = createCachedAPIService;
