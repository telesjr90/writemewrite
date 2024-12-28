import { AnalysisResponse } from '../types/analysis';

export class RequestCache {
    private static instance: RequestCache;
    private cache: Map<string, CacheEntry>;
    private readonly TTL: number = 1000 * 60 * 5; // 5 minutes

    private constructor() {
        this.cache = new Map();
    }

    static getInstance(): RequestCache {
        if (!RequestCache.instance) {
            RequestCache.instance = new RequestCache();
        }
        return RequestCache.instance;
    }

    async getCachedResponse(key: string): Promise<AnalysisResponse | null> {
        const entry = this.cache.get(key);
        if (!entry) return null;

        if (Date.now() - entry.timestamp > this.TTL) {
            this.cache.delete(key);
            return null;
        }

        return entry.data;
    }

    setCachedResponse(key: string, data: AnalysisResponse): void {
        this.cache.set(key, {
            data,
            timestamp: Date.now()
        });
    }

    clearExpiredEntries(): void {
        const now = Date.now();
        for (const [key, entry] of this.cache.entries()) {
            if (now - entry.timestamp > this.TTL) {
                this.cache.delete(key);
            }
        }
    }
}

// Enhanced API Service with caching
export const createCachedAPIService = (baseService: typeof APIService) => {
    return class CachedAPIService extends baseService {
        private cache: RequestCache;

        constructor() {
            super();
            this.cache = RequestCache.getInstance();
        }

        async dramaticaAnalysis(data: AnalysisRequest): Promise<AnalysisResponse> {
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