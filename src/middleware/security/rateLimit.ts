import { BeliefRateLimitError } from '../../errors/types';

/**
 * Request interface for rate limiting
 */
interface RateLimitRequest {
  headers: Headers;
  url: string;
  method: string;
}

/**
 * Rate limit configuration
 */
export interface RateLimitConfig {
  /**
   * Maximum number of tokens (requests) allowed
   */
  limit: number;

  /**
   * Time window in milliseconds
   */
  windowMs: number;

  /**
   * Number of tokens to add per interval
   */
  tokensPerInterval: number;

  /**
   * Interval in milliseconds for token replenishment
   */
  intervalMs: number;

  /**
   * Skip rate limiting for certain requests
   */
  skip?: (req: RateLimitRequest) => boolean | Promise<boolean>;

  /**
   * Custom key generator for rate limiting
   */
  keyGenerator?: (req: RateLimitRequest) => string | Promise<string>;

  /**
   * Custom error handler
   */
  errorHandler?: (error: BeliefRateLimitError) => Response;
}

/**
 * Token bucket state
 */
interface TokenBucket {
  tokens: number;
  lastRefill: number;
}

/**
 * Rate limiting middleware using token bucket algorithm
 */
export class RateLimitMiddleware {
  private buckets: Map<string, TokenBucket>;
  private config: Required<RateLimitConfig>;

  constructor(config: RateLimitConfig) {
    this.buckets = new Map();
    this.config = {
      limit: config.limit,
      windowMs: config.windowMs,
      tokensPerInterval: config.tokensPerInterval,
      intervalMs: config.intervalMs,
      skip: config.skip ?? (() => false),
      keyGenerator: config.keyGenerator ?? this.defaultKeyGenerator.bind(this),
      errorHandler: config.errorHandler ?? this.defaultErrorHandler.bind(this),
    };
  }

  /**
   * Default key generator using IP address
   */
  private defaultKeyGenerator(req: RateLimitRequest): string {
    const forwarded = req.headers.get('x-forwarded-for');
    const ip = forwarded ? forwarded.split(',')[0].trim() : req.headers.get('x-real-ip') ?? 'unknown';
    return `${ip}`;
  }

  /**
   * Default error handler
   */
  private defaultErrorHandler(error: BeliefRateLimitError): Response {
    const retryAfter = (error.details as { retryAfter?: number })?.retryAfter?.toString() ?? '60';
    return new Response(JSON.stringify({
      error: error.message,
      code: error.code,
      details: error.details,
    }), {
      status: 429,
      headers: {
        'Content-Type': 'application/json',
        'Retry-After': retryAfter,
      },
    });
  }

  /**
   * Get token bucket for a key
   */
  private getBucket(key: string): TokenBucket {
    let bucket = this.buckets.get(key);
    if (!bucket) {
      bucket = {
        tokens: this.config.limit,
        lastRefill: Date.now(),
      };
      this.buckets.set(key, bucket);
    }
    return bucket;
  }

  /**
   * Refill tokens in the bucket
   */
  private refillBucket(bucket: TokenBucket): void {
    const now = Date.now();
    const timePassed = now - bucket.lastRefill;
    const intervalsElapsed = Math.floor(timePassed / this.config.intervalMs);

    if (intervalsElapsed > 0) {
      const tokensToAdd = intervalsElapsed * this.config.tokensPerInterval;
      bucket.tokens = Math.min(bucket.tokens + tokensToAdd, this.config.limit);
      bucket.lastRefill = now;
    }
  }

  /**
   * Consume a token from the bucket
   */
  private consumeToken(bucket: TokenBucket): boolean {
    this.refillBucket(bucket);
    if (bucket.tokens >= 1) {
      bucket.tokens -= 1;
      return true;
    }
    return false;
  }

  /**
   * Calculate time until next token is available
   */
  private getRetryAfter(bucket: TokenBucket): number {
    if (bucket.tokens >= 1) return 0;
    const now = Date.now();
    const timeSinceLastRefill = now - bucket.lastRefill;
    const nextRefillIn = this.config.intervalMs - (timeSinceLastRefill % this.config.intervalMs);
    return Math.ceil(nextRefillIn / 1000);
  }

  /**
   * Handle rate limiting for a request
   */
  public async handle(req: RateLimitRequest): Promise<Response | null> {
    try {
      // Check if request should be skipped
      if (await this.config.skip(req)) {
        return null;
      }

      // Get rate limit key
      const key = await this.config.keyGenerator(req);
      const bucket = this.getBucket(key);

      // Try to consume a token
      if (!this.consumeToken(bucket)) {
        const retryAfter = this.getRetryAfter(bucket);
        throw new BeliefRateLimitError('Rate limit exceeded', {
          retryAfter,
          limit: this.config.limit,
          windowMs: this.config.windowMs,
        });
      }

      // Add rate limit headers
      const headers = new Headers();
      headers.set('X-RateLimit-Limit', this.config.limit.toString());
      headers.set('X-RateLimit-Remaining', bucket.tokens.toString());
      headers.set('X-RateLimit-Reset', Math.ceil(bucket.lastRefill / 1000 + this.config.windowMs / 1000).toString());

      // Create response with rate limit headers
      return new Response(null, {
        status: 200,
        headers,
      });
    } catch (error) {
      if (error instanceof BeliefRateLimitError) {
        return this.config.errorHandler(error);
      }
      throw error;
    }
  }

  /**
   * Clear expired buckets
   */
  public clearExpired(): void {
    const now = Date.now();
    for (const [key, bucket] of this.buckets.entries()) {
      if (now - bucket.lastRefill > this.config.windowMs) {
        this.buckets.delete(key);
      }
    }
  }
} 