import type { Request, Response, NextFunction } from 'express'

export interface RateLimitConfig {
  /** Maximum number of requests per window */
  maxRequests: number
  /** Time window in milliseconds */
  windowMs: number
  /** Enable per-IP rate limiting */
  enableIpRateLimit: boolean
  /** Enable per-user rate limiting */
  enableUserRateLimit: boolean
  /** Enable per-endpoint rate limiting */
  enableEndpointRateLimit: boolean
  /** Custom key generator */
  keyGenerator?: (req: Request) => string
  /** Custom skip function */
  skip?: (req: Request) => boolean
  /** Custom error handler */
  errorHandler?: (req: Request, res: Response, next: NextFunction, options: RateLimitConfig) => void
  /** Enable headers */
  enableHeaders: boolean
  /** Enable logging */
  enableLogging: boolean
  /** Storage backend */
  storage?: RateLimitStorage
  /** Custom message */
  message?: string
  /** Custom status code */
  statusCode?: number
}

export interface RateLimitStorage {
  /** Increment counter for key */
  increment: (key: string, windowMs: number) => Promise<{ current: number; resetTime: number }>
  /** Get current count for key */
  get: (key: string) => Promise<{ current: number; resetTime: number } | null>
  /** Reset counter for key */
  reset: (key: string) => Promise<void>
  /** Clear all counters */
  clear: () => Promise<void>
}

export interface RateLimitInfo {
  current: number
  max: number
  remaining: number
  resetTime: number
  resetTimeFormatted: string
}

export class MemoryRateLimitStorage implements RateLimitStorage {
  private store = new Map<string, { count: number; resetTime: number }>()
  private cleanupInterval: NodeJS.Timeout

  constructor(cleanupIntervalMs: number = 60000) {
    // Clean up expired entries periodically
    this.cleanupInterval = setInterval(() => {
      this.cleanup()
    }, cleanupIntervalMs)
  }

  async increment(key: string, windowMs: number): Promise<{ current: number; resetTime: number }> {
    const now = Date.now()
    const resetTime = now + windowMs

    let entry = this.store.get(key)

    if (!entry || now > entry.resetTime) {
      entry = { count: 1, resetTime }
      this.store.set(key, entry)
    } else {
      entry.count++
    }

    return { current: entry.count, resetTime: entry.resetTime }
  }

  async get(key: string): Promise<{ current: number; resetTime: number } | null> {
    const entry = this.store.get(key)
    if (!entry || Date.now() > entry.resetTime) {
      return null
    }
    return { current: entry.count, resetTime: entry.resetTime }
  }

  async reset(key: string): Promise<void> {
    this.store.delete(key)
  }

  async clear(): Promise<void> {
    this.store.clear()
  }

  private cleanup(): void {
    const now = Date.now()
    for (const [key, entry] of this.store.entries()) {
      if (now > entry.resetTime) {
        this.store.delete(key)
      }
    }
  }

  destroy(): void {
    clearInterval(this.cleanupInterval)
  }
}

export class RedisRateLimitStorage implements RateLimitStorage {
  private client: any // Redis client
  private prefix: string

  constructor(client: any, prefix: string = 'rate_limit:') {
    this.client = client
    this.prefix = prefix
  }

  async increment(key: string, windowMs: number): Promise<{ current: number; resetTime: number }> {
    const fullKey = `${this.prefix}${key}`
    const resetTime = Date.now() + windowMs

    const multi = this.client.multi()
    multi.incr(fullKey)
    multi.pexpire(fullKey, windowMs)

    const result = await multi.exec()
    const current = result[0][1]

    return { current, resetTime }
  }

  async get(key: string): Promise<{ current: number; resetTime: number } | null> {
    const fullKey = `${this.prefix}${key}`
    const current = await this.client.get(fullKey)

    if (current === null) {
      return null
    }

    const ttl = await this.client.pttl(fullKey)
    const resetTime = ttl > 0 ? Date.now() + ttl : Date.now()

    return { current: parseInt(current), resetTime }
  }

  async reset(key: string): Promise<void> {
    const fullKey = `${this.prefix}${key}`
    await this.client.del(fullKey)
  }

  async clear(): Promise<void> {
    const keys = await this.client.keys(`${this.prefix}*`)
    if (keys.length > 0) {
      await this.client.del(keys)
    }
  }
}

export class RateLimitMiddleware {
  private config: RateLimitConfig
  private storage: RateLimitStorage

  constructor(config: RateLimitConfig) {
    this.config = {
      maxRequests: 100,
      windowMs: 15 * 60 * 1000, // 15 minutes
      enableIpRateLimit: true,
      enableUserRateLimit: false,
      enableEndpointRateLimit: false,
      enableHeaders: true,
      enableLogging: true,
      message: 'Too many requests, please try again later.',
      statusCode: 429,
      ...config
    }

    this.storage = config.storage || new MemoryRateLimitStorage()
  }

  /**
   * Generate rate limit key for request
   */
  private generateKey(req: Request): string {
    if (this.config.keyGenerator) {
      return this.config.keyGenerator(req)
    }

    const parts: string[] = []

    // Add IP if enabled
    if (this.config.enableIpRateLimit) {
      parts.push(this.getClientIP(req))
    }

    // Add user ID if enabled and available
    if (this.config.enableUserRateLimit && req.user) {
      parts.push(`user:${(req.user as any).id || req.user}`)
    }

    // Add endpoint if enabled
    if (this.config.enableEndpointRateLimit) {
      parts.push(`${req.method}:${req.url.split('?')[0]}`)
    }

    return parts.join(':') || 'default'
  }

  /**
   * Get client IP address
   */
  private getClientIP(req: Request): string {
    return (
      req.headers['x-forwarded-for'] as string ||
      req.headers['x-real-ip'] as string ||
      req.headers['x-client-ip'] as string ||
      req.connection.remoteAddress ||
      req.socket.remoteAddress ||
      req.ip ||
      'unknown'
    )
  }

  /**
   * Check if request should be skipped
   */
  private shouldSkip(req: Request): boolean {
    if (this.config.skip) {
      return this.config.skip(req)
    }

    // Skip for specific HTTP methods
    const skipMethods = ['OPTIONS', 'HEAD']
    if (skipMethods.includes(req.method)) {
      return true
    }

    // Skip for certain paths
    const skipPaths = ['/health', '/metrics', '/status']
    if (skipPaths.includes(req.url)) {
      return true
    }

    return false
  }

  /**
   * Log rate limit event
   */
  private logEvent(message: string, data: any): void {
    if (!this.config.enableLogging) return

    console.log(`[RateLimit] ${message}`, {
      timestamp: new Date().toISOString(),
      ...data
    })
  }

  /**
   * Send rate limit response
   */
  private sendRateLimitResponse(res: Response, info: RateLimitInfo): void {
    const response = {
      success: false,
      error: {
        code: 'RATE_LIMIT_EXCEEDED',
        message: this.config.message,
        retryAfter: Math.ceil((info.resetTime - Date.now()) / 1000)
      },
      rateLimit: {
        current: info.current,
        max: info.max,
        remaining: info.remaining,
        resetTime: info.resetTime,
        resetTimeFormatted: info.resetTimeFormatted
      }
    }

    res.status(this.config.statusCode || 429)
    if (this.config.enableHeaders) {
      res.set({
        'X-RateLimit-Limit': info.max.toString(),
        'X-RateLimit-Remaining': info.remaining.toString(),
        'X-RateLimit-Reset': info.resetTime.toString(),
        'Retry-After': Math.ceil((info.resetTime - Date.now()) / 1000).toString()
      })
    }

    res.json(response)
  }

  /**
   * Rate limiting middleware
   */
  public rateLimit = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      // Check if request should be skipped
      if (this.shouldSkip(req)) {
        next()
        return
      }

      // Generate rate limit key
      const key = this.generateKey(req)

      // Increment counter
      const result = await this.storage.increment(key, this.config.windowMs)
      const info: RateLimitInfo = {
        current: result.current,
        max: this.config.maxRequests,
        remaining: Math.max(0, this.config.maxRequests - result.current),
        resetTime: result.resetTime,
        resetTimeFormatted: new Date(result.resetTime).toISOString()
      }

      // Add rate limit info to request
      req.rateLimit = info

      // Add headers if enabled
      if (this.config.enableHeaders) {
        res.set({
          'X-RateLimit-Limit': info.max.toString(),
          'X-RateLimit-Remaining': info.remaining.toString(),
          'X-RateLimit-Reset': info.resetTime.toString()
        })
      }

      // Check if limit exceeded
      if (result.current > this.config.maxRequests) {
        this.logEvent('Rate limit exceeded', {
          key,
          current: result.current,
          max: this.config.maxRequests,
          ip: this.getClientIP(req),
          url: req.url,
          method: req.method
        })

        if (this.config.errorHandler) {
          this.config.errorHandler(req, res, next, this.config)
        } else {
          this.sendRateLimitResponse(res, info)
        }
        return
      }

      this.logEvent('Request allowed', {
        key,
        current: result.current,
        max: this.config.maxRequests,
        remaining: info.remaining,
        ip: this.getClientIP(req),
        url: req.url,
        method: req.method
      })

      next()

    } catch (error) {
      // If rate limiting fails, allow the request but log the error
      this.logEvent('Rate limiting error', {
        error: error.message,
        ip: this.getClientIP(req),
        url: req.url,
        method: req.method
      })
      next()
    }
  }

  /**
   * Create rate limiter with custom configuration
   */
  public createLimiter(config?: Partial<RateLimitConfig>): RateLimitMiddleware {
    return new RateLimitMiddleware({ ...this.config, ...config })
  }

  /**
   * Get current rate limit info for a key
   */
  public async getRateLimitInfo(key: string): Promise<RateLimitInfo | null> {
    const result = await this.storage.get(key)
    if (!result) return null

    return {
      current: result.current,
      max: this.config.maxRequests,
      remaining: Math.max(0, this.config.maxRequests - result.current),
      resetTime: result.resetTime,
      resetTimeFormatted: new Date(result.resetTime).toISOString()
    }
  }

  /**
   * Reset rate limit for a key
   */
  public async resetRateLimit(key: string): Promise<void> {
    await this.storage.reset(key)
  }

  /**
   * Clear all rate limits
   */
  public async clearAllRateLimits(): Promise<void> {
    await this.storage.clear()
  }
}

/**
 * Create rate limit middleware with default configuration
 */
export function createRateLimitMiddleware(config?: Partial<RateLimitConfig>): RateLimitMiddleware {
  return new RateLimitMiddleware(config || {})
}

/**
 * Pre-configured rate limiters
 */
export const rateLimiters = {
  /** General API rate limiting (100 requests per 15 minutes) */
  general: () => createRateLimitMiddleware({
    maxRequests: 100,
    windowMs: 15 * 60 * 1000
  }),

  /** Strict rate limiting (10 requests per minute) */
  strict: () => createRateLimitMiddleware({
    maxRequests: 10,
    windowMs: 60 * 1000
  }),

  /** Per-endpoint rate limiting (50 requests per minute per endpoint) */
  endpoint: () => createRateLimitMiddleware({
    maxRequests: 50,
    windowMs: 60 * 1000,
    enableEndpointRateLimit: true
  }),

  /** User-based rate limiting (1000 requests per hour per user) */
  user: () => createRateLimitMiddleware({
    maxRequests: 1000,
    windowMs: 60 * 60 * 1000,
    enableUserRateLimit: true,
    enableIpRateLimit: false
  }),

  /** Login attempts rate limiting (5 attempts per 15 minutes) */
  login: () => createRateLimitMiddleware({
    maxRequests: 5,
    windowMs: 15 * 60 * 1000,
    message: 'Too many login attempts. Please try again later.',
    statusCode: 429
  })
}

/**
 * Express request type extension
 */
declare global {
  namespace Express {
    interface Request {
      rateLimit?: RateLimitInfo
    }
  }
}