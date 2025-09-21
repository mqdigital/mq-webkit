import { performance } from 'perf_hooks';

export interface PerformanceMetrics {
  operation: string;
  duration: number;
  memoryUsage: {
    rss: number;
    heapTotal: number;
    heapUsed: number;
    external: number;
  };
  timestamp: number;
  success: boolean;
  metadata?: Record<string, any>;
}

export interface OptimizationOptions {
  enableCaching: boolean;
  enableConcurrency: boolean;
  enableLazyLoading: boolean;
  cacheTimeout?: number;
  maxConcurrentOperations?: number;
}

/**
 * Performance optimization utilities for CLI operations
 */
export class PerformanceOptimizer {
  private metrics: PerformanceMetrics[] = [];
  private cache: Map<string, { value: any; timestamp: number; ttl: number }> = new Map();
  private options: OptimizationOptions;

  constructor(options: OptimizationOptions = {
    enableCaching: true,
    enableConcurrency: true,
    enableLazyLoading: true,
    cacheTimeout: 5 * 60 * 1000, // 5 minutes
    maxConcurrentOperations: 5
  }) {
    this.options = options;
  }

  /**
   * Measure performance of an operation
   */
  async measure<T>(operation: string, fn: () => Promise<T>, metadata?: Record<string, any>): Promise<T> {
    const startTime = performance.now();
    const startMemory = process.memoryUsage();
    let success = false;
    let result: T;

    try {
      result = await fn();
      success = true;
      return result;
    } finally {
      const endTime = performance.now();
      const endMemory = process.memoryUsage();

      const metric: PerformanceMetrics = {
        operation,
        duration: endTime - startTime,
        memoryUsage: {
          rss: endMemory.rss - startMemory.rss,
          heapTotal: endMemory.heapTotal - startMemory.heapTotal,
          heapUsed: endMemory.heapUsed - startMemory.heapUsed,
          external: endMemory.external - startMemory.external
        },
        timestamp: Date.now(),
        success,
        metadata
      };

      this.metrics.push(metric);
      this.logPerformanceWarning(metric);
    }
  }

  /**
   * Execute function with caching
   */
  async withCache<T>(key: string, fn: () => Promise<T>, ttl?: number): Promise<T> {
    if (!this.options.enableCaching) {
      return fn();
    }

    const cacheKey = `cache:${key}`;
    const cached = this.cache.get(cacheKey);

    if (cached && Date.now() - cached.timestamp < (ttl || this.options.cacheTimeout)) {
      return cached.value;
    }

    const result = await fn();
    this.cache.set(cacheKey, {
      value: result,
      timestamp: Date.now(),
      ttl: ttl || this.options.cacheTimeout
    });

    return result;
  }

  /**
   * Execute multiple operations concurrently
   */
  async concurrent<T>(operations: Array<() => Promise<T>>, options?: {
    maxConcurrent?: number;
    batchSize?: number;
  }): Promise<T[]> {
    if (!this.options.enableConcurrency) {
      return Promise.all(operations.map(op => op()));
    }

    const maxConcurrent = options?.maxConcurrent || this.options.maxConcurrentOperations!;
    const batchSize = options?.batchSize || 10;

    if (operations.length <= batchSize) {
      return Promise.all(operations.map(op => op()));
    }

    const results: T[] = [];
    const batches: Array<Array<() => Promise<T>>> = [];

    // Split operations into batches
    for (let i = 0; i < operations.length; i += batchSize) {
      batches.push(operations.slice(i, i + batchSize));
    }

    // Process batches with concurrency limit
    for (const batch of batches) {
      const concurrentBatches: Array<Promise<T[]>> = [];

      for (let i = 0; i < batch.length; i += maxConcurrent) {
        const batchChunk = batch.slice(i, i + maxConcurrent);
        concurrentBatches.push(Promise.all(batchChunk.map(op => op())));
      }

      const batchResults = await Promise.all(concurrentBatches);
      results.push(...batchResults.flat());
    }

    return results;
  }

  /**
   * Lazy value initialization
   */
  lazy<T>(fn: () => T): () => T {
    if (!this.options.enableLazyLoading) {
      return fn;
    }

    let cached: T | null = null;
    let initialized = false;

    return () => {
      if (!initialized) {
        cached = fn();
        initialized = true;
      }
      return cached!;
    };
  }

  /**
   * Rate limiting for expensive operations
   */
  async rateLimit<T>(
    operation: () => Promise<T>,
    options: {
      key: string;
      limit: number; // operations per interval
      interval: number; // in milliseconds
    }
  ): Promise<T> {
    const now = Date.now();
    const key = `rate:${options.key}`;
    const cacheKey = `rate:${key}:count`;
    const timeKey = `rate:${key}:time`;

    const cachedCount = this.cache.get(cacheKey);
    const cachedTime = this.cache.get(timeKey);

    let count = 0;
    let lastReset = now;

    if (cachedCount && cachedTime && now - cachedTime.timestamp < options.interval) {
      count = cachedCount.value;
      lastReset = cachedTime.value;
    }

    if (now - lastReset >= options.interval) {
      count = 0;
      lastReset = now;
      this.cache.set(timeKey, { value: lastReset, timestamp: now, ttl: options.interval });
    }

    if (count >= options.limit) {
      const waitTime = options.interval - (now - lastReset);
      throw new Error(`Rate limit exceeded. Wait ${Math.ceil(waitTime / 1000)} seconds.`);
    }

    this.cache.set(cacheKey, { value: count + 1, timestamp: now, ttl: options.interval });
    return operation();
  }

  /**
   * Debounce function calls
   */
  debounce<T extends any[]>(
    fn: (...args: T) => void,
    delay: number
  ): (...args: T) => void {
    let timeoutId: NodeJS.Timeout | null = null;

    return (...args: T) => {
      if (timeoutId) {
        clearTimeout(timeoutId);
      }

      timeoutId = setTimeout(() => {
        fn(...args);
        timeoutId = null;
      }, delay);
    };
  }

  /**
   * Memory usage monitoring
   */
  getMemoryUsage(): {
    rss: number;
    heapTotal: number;
    heapUsed: number;
    external: number;
    percentage: number;
  } {
    const usage = process.memoryUsage();
    const total = require('os').totalmem();
    const percentage = (usage.rss / total) * 100;

    return {
      rss: usage.rss,
      heapTotal: usage.heapTotal,
      heapUsed: usage.heapUsed,
      external: usage.external,
      percentage
    };
  }

  /**
   * Performance metrics analysis
   */
  analyzeMetrics(): {
    totalOperations: number;
    averageDuration: number;
    slowestOperation: string;
    fastestOperation: string;
    successRate: number;
    memoryGrowth: number;
    recommendations: string[];
  } {
    const successfulOps = this.metrics.filter(m => m.success);
    const failedOps = this.metrics.filter(m => !m.success);
    const durations = this.metrics.map(m => m.duration);
    const memoryUsages = this.metrics.map(m => m.memoryUsage.heapUsed);

    const recommendations: string[] = [];

    // Analyze performance
    if (durations.length > 0) {
      const avgDuration = durations.reduce((a, b) => a + b, 0) / durations.length;
      const slowOps = this.metrics.filter(m => m.duration > avgDuration * 2);

      if (slowOps.length > 0) {
        recommendations.push(`Consider optimizing slow operations: ${slowOps.map(o => o.operation).join(', ')}`);
      }
    }

    // Analyze memory usage
    if (memoryUsages.length > 0) {
      const memoryGrowth = memoryUsages[memoryUsages.length - 1] - memoryUsages[0];
      if (memoryGrowth > 50 * 1024 * 1024) { // 50MB
        recommendations.push('High memory growth detected. Consider implementing memory cleanup.');
      }
    }

    // Analyze success rate
    const successRate = this.metrics.length > 0 ? (successfulOps.length / this.metrics.length) * 100 : 0;
    if (successRate < 95) {
      recommendations.push('Low success rate detected. Check error handling and retry logic.');
    }

    return {
      totalOperations: this.metrics.length,
      averageDuration: durations.length > 0 ? durations.reduce((a, b) => a + b, 0) / durations.length : 0,
      slowestOperation: durations.length > 0 ?
        this.metrics[durations.indexOf(Math.max(...durations))].operation : 'N/A',
      fastestOperation: durations.length > 0 ?
        this.metrics[durations.indexOf(Math.min(...durations))].operation : 'N/A',
      successRate,
      memoryGrowth: memoryUsages.length > 1 ?
        memoryUsages[memoryUsages.length - 1] - memoryUsages[0] : 0,
      recommendations
    };
  }

  /**
   * Clear cache and metrics
   */
  clear(): void {
    this.cache.clear();
    this.metrics = [];
  }

  /**
   * Get cache statistics
   */
  getCacheStats(): {
    cacheSize: number;
    metricsCount: number;
    options: OptimizationOptions;
  } {
    return {
      cacheSize: this.cache.size,
      metricsCount: this.metrics.length,
      options: this.options
    };
  }

  /**
   * Log performance warnings
   */
  private logPerformanceWarning(metric: PerformanceMetrics): void {
    const warnings: string[] = [];

    // Duration warnings
    if (metric.duration > 5000) { // 5 seconds
      warnings.push(`Operation "${metric.operation}" took ${metric.duration}ms to complete`);
    }

    // Memory warnings
    if (metric.memoryUsage.heapUsed > 10 * 1024 * 1024) { // 10MB
      warnings.push(`Operation "${metric.operation}" used ${Math.round(metric.memoryUsage.heapUsed / 1024 / 1024)}MB of heap memory`);
    }

    // Success warnings
    if (!metric.success) {
      warnings.push(`Operation "${metric.operation}" failed`);
    }

    if (warnings.length > 0) {
      warnings.forEach(warning => console.warn(`[Performance] ${warning}`));
    }
  }

  /**
   * Export metrics for monitoring
   */
  exportMetrics(): PerformanceMetrics[] {
    return [...this.metrics];
  }

  /**
   * Import metrics (useful for distributed systems)
   */
  importMetrics(metrics: PerformanceMetrics[]): void {
    this.metrics.push(...metrics);
  }
}

/**
 * Singleton instance for global performance monitoring
 */
export const performanceOptimizer = new PerformanceOptimizer();