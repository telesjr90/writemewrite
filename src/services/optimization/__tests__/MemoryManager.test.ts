import { CacheManager } from '../../processing/cache/AnalysisCache';
import {
  AdvancedMemoryManager,
  GCSchedulerConfig,
  MemoryStats,
  MemoryThresholds,
} from '../MemoryManager';

// Mock CacheManager
class MockCacheManager implements CacheManager {
  private size: number = 0;

  async getSize(): Promise<number> {
    return this.size;
  }

  setSize(size: number): void {
    this.size = size;
  }

  async trim(targetSize: number): Promise<void> {
    this.size = Math.min(this.size, targetSize);
  }

  async clear(): Promise<void> {
    this.size = 0;
  }
}

describe('AdvancedMemoryManager', () => {
  let memoryManager: AdvancedMemoryManager;
  let cacheManager: MockCacheManager;
  let warningCallback: jest.Mock;

  const memoryThresholds: MemoryThresholds = {
    warning: 500 * 1024 * 1024, // 500MB
    critical: 800 * 1024 * 1024, // 800MB
    maxCache: 200 * 1024 * 1024, // 200MB
  };

  const gcConfig: GCSchedulerConfig = {
    minInterval: 1000, // 1 second
    heapThreshold: 400 * 1024 * 1024, // 400MB
    maxRetries: 3,
  };

  beforeEach(() => {
    cacheManager = new MockCacheManager();
    memoryManager = new AdvancedMemoryManager(
      memoryThresholds,
      gcConfig,
      cacheManager
    );
    warningCallback = jest.fn();
    memoryManager.registerWarningCallback(warningCallback);
  });

  describe('trackUsage', () => {
    it('should track memory usage correctly', async () => {
      const stats = await memoryManager.trackUsage();

      expect(stats).toHaveProperty('heapUsed');
      expect(stats).toHaveProperty('heapTotal');
      expect(stats).toHaveProperty('externalMemory');
      expect(stats).toHaveProperty('cacheSize');
      expect(stats).toHaveProperty('timestamp');
    });

    it('should notify callbacks when warning threshold is exceeded', async () => {
      // Mock process.memoryUsage
      const originalMemoryUsage = process.memoryUsage;
      process.memoryUsage = jest.fn().mockReturnValue({
        heapUsed: 600 * 1024 * 1024, // Above warning threshold
        heapTotal: 1024 * 1024 * 1024,
        external: 0,
      });

      await memoryManager.trackUsage();

      expect(warningCallback).toHaveBeenCalled();

      // Restore original function
      process.memoryUsage = originalMemoryUsage;
    });
  });

  describe('optimizeMemory', () => {
    it('should optimize memory when warning threshold is exceeded', async () => {
      // Set up initial conditions
      cacheManager.setSize(180 * 1024 * 1024); // Near maxCache

      // Mock process.memoryUsage
      const originalMemoryUsage = process.memoryUsage;
      process.memoryUsage = jest.fn().mockReturnValue({
        heapUsed: 600 * 1024 * 1024, // Above warning threshold
        heapTotal: 1024 * 1024 * 1024,
        external: 0,
      });

      await memoryManager.optimizeMemory();

      // Cache should be trimmed
      const newCacheSize = await cacheManager.getSize();
      expect(newCacheSize).toBeLessThan(180 * 1024 * 1024);

      // Restore original function
      process.memoryUsage = originalMemoryUsage;
    });
  });

  describe('handleLowMemory', () => {
    it('should handle low memory conditions', async () => {
      // Set up initial conditions
      cacheManager.setSize(150 * 1024 * 1024);

      await memoryManager.handleLowMemory();

      // Cache should be cleared
      const newCacheSize = await cacheManager.getSize();
      expect(newCacheSize).toBe(0);
    });

    it('should throw error if memory remains critical after optimization', async () => {
      // Mock process.memoryUsage to simulate persistent critical memory usage
      const originalMemoryUsage = process.memoryUsage;
      process.memoryUsage = jest.fn().mockReturnValue({
        heapUsed: 900 * 1024 * 1024, // Above critical threshold
        heapTotal: 1024 * 1024 * 1024,
        external: 0,
      });

      await expect(memoryManager.handleLowMemory()).rejects.toThrow(
        'Critical memory usage persists after optimization'
      );

      // Restore original function
      process.memoryUsage = originalMemoryUsage;
    });
  });

  describe('Memory trend analysis', () => {
    it('should track memory history', async () => {
      // Generate multiple memory stats
      for (let i = 0; i < 5; i++) {
        await memoryManager.trackUsage();
      }

      const history = memoryManager.getMemoryHistory();
      expect(history.length).toBeGreaterThan(0);
      expect(history[0]).toHaveProperty('timestamp');
    });
  });

  describe('Warning callbacks', () => {
    it('should manage warning callbacks correctly', () => {
      const callback = jest.fn();

      memoryManager.registerWarningCallback(callback);
      memoryManager.unregisterWarningCallback(callback);

      // Trigger a warning condition
      const stats: MemoryStats = {
        heapUsed: 600 * 1024 * 1024,
        heapTotal: 1024 * 1024 * 1024,
        externalMemory: 0,
        cacheSize: 0,
        timestamp: Date.now(),
      };

      // @ts-ignore - Accessing private method for testing
      memoryManager['notifyWarningCallbacks'](stats);

      expect(callback).not.toHaveBeenCalled();
    });
  });
});
