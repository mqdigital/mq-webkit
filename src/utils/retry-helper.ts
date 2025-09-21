/**
 * Retry helper utilities for handling unreliable operations
 */

import { ErrorHandler } from './error-handler';

export interface RetryOptions {
  maxAttempts?: number;
  initialDelayMs?: number;
  maxDelayMs?: number;
  backoffFactor?: number;
  jitter?: boolean;
  onRetry?: (error: Error, attempt: number) => void;
  onSuccess?: (attempt: number) => void;
  shouldRetry?: (error: Error) => boolean;
}

export class RetryHelper {
  private static readonly DEFAULT_OPTIONS: Required<RetryOptions> = {
    maxAttempts: 3,
    initialDelayMs: 1000,
    maxDelayMs: 30000,
    backoffFactor: 2,
    jitter: true,
    onRetry: () => {},
    onSuccess: () => {},
    shouldRetry: (error) => this.isRetryableError(error)
  };

  /**
   * Execute an operation with retry logic
   */
  static async withRetry<T>(
    operation: () => Promise<T>,
    options: RetryOptions = {}
  ): Promise<T> {
    const config = { ...this.DEFAULT_OPTIONS, ...options };
    let lastError: Error;

    for (let attempt = 1; attempt <= config.maxAttempts; attempt++) {
      try {
        const result = await operation();
        if (attempt > 1) {
          config.onSuccess(attempt);
        }
        return result;
      } catch (error) {
        lastError = error as Error;

        if (attempt === config.maxAttempts || !config.shouldRetry(lastError)) {
          throw lastError;
        }

        const delay = this.calculateDelay(attempt, config);
        config.onRetry(lastError, attempt);

        await this.delay(delay);
      }
    }

    throw lastError!;
  }

  /**
   * Execute with network-specific retry logic
   */
  static async withNetworkRetry<T>(
    operation: () => Promise<T>,
    context?: string
  ): Promise<T> {
    return this.withRetry(operation, {
      maxAttempts: 3,
      initialDelayMs: 1000,
      maxDelayMs: 10000,
      onRetry: (error, attempt) => {
        console.warn(`Network retry ${attempt}/3 for ${context || 'operation'}: ${error.message}`);
      },
      shouldRetry: (error) => this.isNetworkError(error)
    });
  }

  /**
   * Execute with file system retry logic
   */
  static async withFileRetry<T>(
    operation: () => Promise<T>,
    context?: string
  ): Promise<T> {
    return this.withRetry(operation, {
      maxAttempts: 3,
      initialDelayMs: 500,
      maxDelayMs: 5000,
      onRetry: (error, attempt) => {
        console.warn(`File operation retry ${attempt}/3 for ${context || 'operation'}: ${error.message}`);
      },
      shouldRetry: (error) => this.isFileError(error)
    });
  }

  /**
   * Calculate delay with exponential backoff and optional jitter
   */
  private static calculateDelay(attempt: number, config: Required<RetryOptions>): number {
    const delay = Math.min(
      config.initialDelayMs * Math.pow(config.backoffFactor, attempt - 1),
      config.maxDelayMs
    );

    if (config.jitter) {
      return delay * (0.5 + Math.random() * 0.5); // Add 50% jitter
    }

    return delay;
  }

  /**
   * Create a delay promise
   */
  private static delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Check if an error is retryable for general operations
   */
  private static isRetryableError(error: Error): boolean {
    // Network errors
    if (this.isNetworkError(error)) {
      return true;
    }

    // File system errors that might be transient
    if (this.isFileError(error)) {
      return true;
    }

    // Resource temporarily unavailable
    if (error.message.includes('ETIMEDOUT') ||
        error.message.includes('EAGAIN') ||
        error.message.includes('temporary')) {
      return true;
    }

    return false;
  }

  /**
   * Check if an error is a network error
   */
  private static isNetworkError(error: Error): boolean {
    const networkErrorCodes = [
      'ENETDOWN', 'ENETUNREACH', 'ENETRESET', 'ECONNABORTED',
      'ECONNRESET', 'ENOBUFS', 'EISCONN', 'ENOTCONN', 'ESHUTDOWN',
      'ETIMEDOUT', 'ECONNREFUSED', 'EHOSTDOWN', 'EHOSTUNREACH'
    ];

    return networkErrorCodes.some(code => error.message.includes(code)) ||
           error.message.includes('network') ||
           error.message.includes('fetch') ||
           error.message.includes('timeout');
  }

  /**
   * Check if an error is a file system error
   */
  private static isFileError(error: Error): boolean {
    const fileErrorCodes = [
      'EBUSY', 'EMFILE', 'ENFILE', 'ETXTBSY'
    ];

    return fileErrorCodes.some(code => error.message.includes(code)) ||
           error.message.includes('file') ||
           error.message.includes('permission') ||
           error.message.includes('lock');
  }
}

/**
 * Circuit breaker pattern for handling cascading failures
 */
export class CircuitBreaker {
  private failureCount = 0;
  private lastFailureTime = 0;
  private state: 'CLOSED' | 'OPEN' | 'HALF_OPEN' = 'CLOSED';

  constructor(
    private readonly failureThreshold: number = 5,
    private readonly timeoutMs: number = 60000,
    private readonly monitoringPeriodMs: number = 60000
  ) {}

  async execute<T>(operation: () => Promise<T>): Promise<T> {
    if (this.state === 'OPEN') {
      if (Date.now() - this.lastFailureTime > this.timeoutMs) {
        this.state = 'HALF_OPEN';
        console.log('Circuit breaker transitioning to HALF_OPEN state');
      } else {
        throw new Error('Circuit breaker is OPEN - service temporarily unavailable');
      }
    }

    try {
      const result = await operation();
      this.onSuccess();
      return result;
    } catch (error) {
      this.onFailure();
      throw error;
    }
  }

  private onSuccess(): void {
    this.failureCount = 0;
    this.state = 'CLOSED';
  }

  private onFailure(): void {
    this.failureCount++;
    this.lastFailureTime = Date.now();

    if (this.failureCount >= this.failureThreshold) {
      this.state = 'OPEN';
      console.error(`Circuit breaker OPENED after ${this.failureCount} failures`);
    }
  }

  getState(): string {
    return this.state;
  }

  getFailureCount(): number {
    return this.failureCount;
  }
}