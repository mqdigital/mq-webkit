import type { Request, Response, NextFunction } from 'express'
import { z } from 'zod'

export interface APIError {
  code: string
  message: string
  details?: any
  stack?: string
  timestamp: string
  requestId: string
}

export interface ErrorResponse {
  success: false
  error: APIError
}

export interface MiddlewareConfig {
  /** Enable detailed error reporting in development */
  development: boolean
  /** Enable error logging */
  enableLogging: boolean
  /** Enable request ID tracking */
  enableRequestId: boolean
  /** Enable performance monitoring */
  enablePerformance: boolean
  /** Custom error handlers */
  errorHandlers?: Record<string, (error: any, req: Request, res: Response) => void>
  /** Logging service */
  logger?: {
    info: (message: string, meta?: any) => void
    warn: (message: string, meta?: any) => void
    error: (message: string, meta?: any) => void
    debug: (message: string, meta?: any) => void
  }
}

export class ErrorMiddleware {
  private config: MiddlewareConfig

  constructor(config: MiddlewareConfig) {
    this.config = {
      development: false,
      enableLogging: true,
      enableRequestId: true,
      enablePerformance: true,
      logger: console,
      ...config
    }
  }

  /**
   * Generate unique request ID
   */
  private generateRequestId(): string {
    return `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
  }

  /**
   * Extract error information
   */
  private extractError(error: any): APIError {
    const timestamp = new Date().toISOString()
    const requestId = this.config.enableRequestId ? this.generateRequestId() : ''

    // Handle Zod validation errors
    if (error instanceof z.ZodError) {
      return {
        code: 'VALIDATION_ERROR',
        message: 'Invalid request data',
        details: error.errors,
        timestamp,
        requestId
      }
    }

    // Handle built-in error types
    if (error.name === 'ValidationError') {
      return {
        code: 'VALIDATION_ERROR',
        message: error.message,
        details: error.details,
        timestamp,
        requestId
      }
    }

    if (error.name === 'NotFoundError') {
      return {
        code: 'NOT_FOUND',
        message: error.message || 'Resource not found',
        timestamp,
        requestId
      }
    }

    if (error.name === 'UnauthorizedError') {
      return {
        code: 'UNAUTHORIZED',
        message: error.message || 'Unauthorized access',
        timestamp,
        requestId
      }
    }

    if (error.name === 'ForbiddenError') {
      return {
        code: 'FORBIDDEN',
        message: error.message || 'Access forbidden',
        timestamp,
        requestId
      }
    }

    // Handle custom error codes
    if (error.code) {
      return {
        code: error.code,
        message: error.message || 'An error occurred',
        details: error.details,
        stack: this.config.development ? error.stack : undefined,
        timestamp,
        requestId
      }
    }

    // Generic error
    return {
      code: 'INTERNAL_SERVER_ERROR',
      message: this.config.development ? error.message : 'Internal server error',
      details: this.config.development ? error.details : undefined,
      stack: this.config.development ? error.stack : undefined,
      timestamp,
      requestId
    }
  }

  /**
   * Log error information
   */
  private logError(error: APIError, req: Request, originalError: any): void {
    if (!this.config.enableLogging || !this.config.logger) return

    const logData = {
      error,
      request: {
        method: req.method,
        url: req.url,
        headers: req.headers,
        body: req.body,
        query: req.query,
        params: req.params,
        ip: req.ip,
        userAgent: req.get('user-agent')
      },
      originalError: this.config.development ? originalError : undefined
    }

    switch (error.code) {
      case 'VALIDATION_ERROR':
        this.config.logger.warn('Validation error', logData)
        break
      case 'NOT_FOUND':
        this.config.logger.info('Not found error', logData)
        break
      case 'UNAUTHORIZED':
      case 'FORBIDDEN':
        this.config.logger.warn('Authorization error', logData)
        break
      default:
        this.config.logger.error('Internal server error', logData)
    }
  }

  /**
   * Send error response
   */
  private sendError(error: APIError, res: Response): void {
    const response: ErrorResponse = {
      success: false,
      error
    }

    // Set appropriate HTTP status code
    const statusCodeMap: Record<string, number> = {
      'VALIDATION_ERROR': 400,
      'UNAUTHORIZED': 401,
      'FORBIDDEN': 403,
      'NOT_FOUND': 404,
      'CONFLICT': 409,
      'UNPROCESSABLE_ENTITY': 422,
      'TOO_MANY_REQUESTS': 429,
      'INTERNAL_SERVER_ERROR': 500,
      'BAD_GATEWAY': 502,
      'SERVICE_UNAVAILABLE': 503,
      'GATEWAY_TIMEOUT': 504
    }

    const statusCode = statusCodeMap[error.code] || 500
    res.status(statusCode).json(response)
  }

  /**
   * Handle custom error handlers
   */
  private handleCustomError(error: any, req: Request, res: Response): boolean {
    if (!this.config.errorHandlers || !error.code) return false

    const handler = this.config.errorHandlers[error.code]
    if (handler) {
      handler(error, req, res)
      return true
    }

    return false
  }

  /**
   * Error handling middleware
   */
  public handleError = (error: any, req: Request, res: Response, next: NextFunction): void => {
    try {
      // Try custom error handlers first
      if (this.handleCustomError(error, req, res)) {
        return
      }

      // Extract error information
      const apiError = this.extractError(error)

      // Log the error
      this.logError(apiError, req, error)

      // Send error response
      this.sendError(apiError, res)

    } catch (handlerError) {
      // If error handler fails, send a basic error response
      res.status(500).json({
        success: false,
        error: {
          code: 'ERROR_HANDLER_FAILED',
          message: 'Error handler failed',
          timestamp: new Date().toISOString()
        }
      })
    }
  }

  /**
   * Request logging middleware
   */
  public logRequest = (req: Request, res: Response, next: NextFunction): void => {
    if (!this.config.enableLogging || !this.config.logger) {
      next()
      return
    }

    const startTime = Date.now()
    const requestId = this.config.enableRequestId ? this.generateRequestId() : ''

    // Attach request ID to request object
    if (this.config.enableRequestId) {
      req.headers['x-request-id'] = requestId
    }

    // Log request start
    this.config.logger.info('Request started', {
      requestId,
      method: req.method,
      url: req.url,
      ip: req.ip,
      userAgent: req.get('user-agent')
    })

    // Override res.end to log request completion
    const originalEnd = res.end
    res.end = function(chunk?: any, encoding?: any) {
      const duration = Date.now() - startTime

      // Log request completion
      if (this.config.logger) {
        this.config.logger.info('Request completed', {
          requestId,
          method: req.method,
          url: req.url,
          statusCode: res.statusCode,
          duration,
          contentLength: res.get('content-length')
        })
      }

      originalEnd.call(this, chunk, encoding)
    }.bind(this)

    next()
  }

  /**
   * Performance monitoring middleware
   */
  public monitorPerformance = (req: Request, res: Response, next: NextFunction): void => {
    if (!this.config.enablePerformance) {
      next()
      return
    }

    const startTime = process.hrtime.bigint()

    // Override res.end to measure performance
    const originalEnd = res.end
    res.end = function(chunk?: any, encoding?: any) {
      const endTime = process.hrtime.bigint()
      const durationNs = endTime - startTime
      const durationMs = Number(durationNs) / 1000000

      // Add performance headers
      res.set('X-Response-Time', `${durationMs.toFixed(2)}ms`)

      if (this.config.enableLogging && this.config.logger) {
        this.config.logger.debug('Performance metrics', {
          method: req.method,
          url: req.url,
          statusCode: res.statusCode,
          durationMs,
          durationNs: durationNs.toString()
        })
      }

      originalEnd.call(this, chunk, encoding)
    }.bind(this)

    next()
  }

  /**
   * Request ID middleware
   */
  public addRequestId = (req: Request, res: Response, next: NextFunction): void => {
    if (this.config.enableRequestId) {
      const requestId = this.generateRequestId()
      req.headers['x-request-id'] = requestId
      res.set('X-Request-ID', requestId)
    }
    next()
  }

  /**
   * Health check middleware
   */
  public healthCheck = (req: Request, res: Response, next: NextFunction): void => {
    if (req.url === '/health') {
      res.json({
        success: true,
        status: 'healthy',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        memory: process.memoryUsage(),
        version: process.version
      })
      return
    }
    next()
  }

  /**
   * Create middleware chain
   */
  public createMiddlewareChain(): (req: Request, res: Response, next: NextFunction)[] {
    const middlewares: ((req: Request, res: Response, next: NextFunction) => void)[] = []

    if (this.config.enableRequestId) {
      middlewares.push(this.addRequestId)
    }

    if (this.config.enablePerformance) {
      middlewares.push(this.monitorPerformance)
    }

    if (this.config.enableLogging) {
      middlewares.push(this.logRequest)
    }

    middlewares.push(this.healthCheck)

    return middlewares
  }
}

/**
 * Create error middleware with default configuration
 */
export function createErrorMiddleware(config?: Partial<MiddlewareConfig>): ErrorMiddleware {
  return new ErrorMiddleware({
    development: process.env.NODE_ENV === 'development',
    enableLogging: true,
    enableRequestId: true,
    enablePerformance: true,
    ...config
  })
}

/**
 * Express error handler wrapper
 */
export function errorHandler(middleware: ErrorMiddleware) {
  return middleware.handleError
}

/**
 * Not found error handler
 */
export function notFoundHandler(req: Request, res: Response): void {
  res.status(404).json({
    success: false,
    error: {
      code: 'NOT_FOUND',
      message: `Route ${req.method} ${req.url} not found`,
      timestamp: new Date().toISOString()
    }
  })
}