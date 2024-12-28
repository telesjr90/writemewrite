import { Router } from 'express';
import { CacheManager } from '../utils/cache/cacheManager';
import { z } from 'zod';

const router = Router();

interface HealthStatus {
  status: 'healthy' | 'unhealthy';
  timestamp: string;
  version: string;
  services: {
    redis: boolean;
    database: boolean;
    oauth: boolean;
  };
  metrics: {
    memory: {
      heapUsed: number;
      heapTotal: number;
      external: number;
    };
    uptime: number;
  };
}

const HealthResponseSchema = z.object({
  status: z.enum(['healthy', 'unhealthy']),
  timestamp: z.string(),
  version: z.string(),
  services: z.object({
    redis: z.boolean(),
    database: z.boolean(),
    oauth: z.boolean()
  }),
  metrics: z.object({
    memory: z.object({
      heapUsed: z.number(),
      heapTotal: z.number(),
      external: z.number()
    }),
    uptime: z.number()
  })
});

async function checkRedisHealth(cacheManager: CacheManager): Promise<boolean> {
  try {
    await cacheManager.set('health-check', 'ok', 10);
    const result = await cacheManager.get('health-check');
    return result === 'ok';
  } catch (error) {
    console.error('Redis health check failed:', error);
    return false;
  }
}

async function checkDatabaseHealth(): Promise<boolean> {
  try {
    // Add your database health check here
    // For example: await db.query('SELECT 1');
    return true;
  } catch (error) {
    console.error('Database health check failed:', error);
    return false;
  }
}

async function checkOAuthHealth(): Promise<boolean> {
  try {
    // Add your OAuth health check here
    // For example: check if OAuth providers are configured
    return true;
  } catch (error) {
    console.error('OAuth health check failed:', error);
    return false;
  }
}

router.get('/', async (req, res) => {
  const cacheManager = req.app.get('cacheManager');

  const [redisHealth, dbHealth, oauthHealth] = await Promise.all([
    checkRedisHealth(cacheManager),
    checkDatabaseHealth(),
    checkOAuthHealth()
  ]);

  const memory = process.memoryUsage();
  const healthStatus: HealthStatus = {
    status: redisHealth && dbHealth && oauthHealth ? 'healthy' : 'unhealthy',
    timestamp: new Date().toISOString(),
    version: process.env.npm_package_version || '1.0.0',
    services: {
      redis: redisHealth,
      database: dbHealth,
      oauth: oauthHealth
    },
    metrics: {
      memory: {
        heapUsed: Math.round(memory.heapUsed / 1024 / 1024),
        heapTotal: Math.round(memory.heapTotal / 1024 / 1024),
        external: Math.round(memory.external / 1024 / 1024)
      },
      uptime: process.uptime()
    }
  };

  try {
    // Validate response format
    HealthResponseSchema.parse(healthStatus);

    res.status(healthStatus.status === 'healthy' ? 200 : 503)
      .json(healthStatus);
  } catch (error) {
    console.error('Health check response validation failed:', error);
    res.status(500).json({
      status: 'unhealthy',
      error: 'Internal server error'
    });
  }
});

export default router; 