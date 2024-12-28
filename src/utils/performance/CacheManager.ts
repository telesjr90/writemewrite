interface CacheConfig {
  strategy: 'lru' | 'fifo' | 'lfu';
  maxSize: number;
  ttl: number;
  enableCompression: boolean;
  persistToDisk: boolean;
  compressionLevel: number;
}

interface CacheStats {
  hits: number;
  misses: number;
  size: number;
  evictions: number;
  lastEviction: number;
}

interface CacheItem<T> {
  key: string;
  value: T;
  size: number;
  hits: number;
  lastAccess: number;
  expires: number;
  compressed?: boolean;
}

export class CacheManager {
  private config: CacheConfig;
  private cache: Map<string, CacheItem<any>>;
  private stats: CacheStats;
  private totalSize: number = 0;

  constructor(config: Partial<CacheConfig> = {}) {
    this.config = {
      strategy: 'lru',
      maxSize: 100 * 1024 * 1024, // 100MB
      ttl: 3600000, // 1 hour
      enableCompression: true,
      persistToDisk: false,
      compressionLevel: 6,
      ...config
    };

    this.cache = new Map();
    this.stats = {
      hits: 0,
      misses: 0,
      size: 0,
      evictions: 0,
      lastEviction: 0
    };

    this.initializeCache();
  }

  private initializeCache(): void {
    if (this.config.persistToDisk) {
      this.loadFromDisk();
    }
  }

  async set<T>(
    key: string,
    value: T,
    options: {
      ttl?: number;
      priority?: number;
      compress?: boolean;
    } = {}
  ): Promise<void> {
    const size = this.calculateSize(value);

    // Check if we need to make space
    if (this.totalSize + size > this.config.maxSize) {
      await this.evict(size);
    }

    const item: CacheItem<T> = {
      key,
      value,
      size,
      hits: 0,
      lastAccess: Date.now(),
      expires: Date.now() + (options.ttl || this.config.ttl)
    };

    if (options.compress ?? this.config.enableCompression) {
      item.value = await this.compress(value);
      item.compressed = true;
    }

    this.cache.set(key, item);
    this.totalSize += size;
    this.stats.size = this.totalSize;
  }

  async get<T>(key: string): Promise<T | null> {
    const item = this.cache.get(key);
    if (!item) {
      this.stats.misses++;
      return null;
    }

    if (item.expires < Date.now()) {
      this.cache.delete(key);
      this.totalSize -= item.size;
      this.stats.size = this.totalSize;
      this.stats.misses++;
      return null;
    }

    item.hits++;
    item.lastAccess = Date.now();
    this.stats.hits++;

    if (item.compressed) {
      return this.decompress(item.value);
    }
    return item.value;
  }

  private async evict(requiredSize: number): Promise<void> {
    let evictedSize = 0;
    const entries = Array.from(this.cache.entries());

    switch (this.config.strategy) {
      case 'lru':
        entries.sort((a, b) => a[1].lastAccess - b[1].lastAccess);
        break;
      case 'fifo':
        // Already in insertion order
        break;
      case 'lfu':
        entries.sort((a, b) => a[1].hits - b[1].hits);
        break;
    }

    for (const [key, item] of entries) {
      if (evictedSize >= requiredSize) break;

      this.cache.delete(key);
      evictedSize += item.size;
      this.totalSize -= item.size;
      this.stats.evictions++;
    }

    this.stats.lastEviction = Date.now();
    this.stats.size = this.totalSize;

    if (this.config.persistToDisk) {
      await this.saveToDisk();
    }
  }

  private calculateSize(value: any): number {
    // Basic size estimation
    return new TextEncoder().encode(JSON.stringify(value)).length;
  }

  private async compress(value: any): Promise<any> {
    if (typeof CompressionStream === 'undefined') {
      return value;
    }

    // Implementation would use CompressionStream API
    return value;
  }

  private async decompress(value: any): Promise<any> {
    if (typeof DecompressionStream === 'undefined') {
      return value;
    }

    // Implementation would use DecompressionStream API
    return value;
  }

  private async loadFromDisk(): Promise<void> {
    // Implementation for loading cache from disk
    // Would typically use IndexedDB or similar
  }

  private async saveToDisk(): Promise<void> {
    // Implementation for saving cache to disk
    // Would typically use IndexedDB or similar
  }

  clear(): void {
    this.cache.clear();
    this.totalSize = 0;
    this.stats.size = 0;
  }

  getStats(): CacheStats {
    return { ...this.stats };
  }

  getConfig(): CacheConfig {
    return { ...this.config };
  }

  dispose(): void {
    if (this.config.persistToDisk) {
      this.saveToDisk().catch(console.error);
    }
    this.clear();
  }
} 