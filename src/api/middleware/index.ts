export { ErrorMiddleware, createErrorMiddleware, errorHandler, notFoundHandler } from './error'
export type { APIError, ErrorResponse, MiddlewareConfig } from './error'

export { RateLimitMiddleware, createRateLimitMiddleware, MemoryRateLimitStorage, RedisRateLimitStorage, rateLimiters } from './rate-limit'
export type { RateLimitConfig, RateLimitStorage, RateLimitInfo } from './rate-limit'

export { ResponseMiddleware, createResponseMiddleware, responseUtils } from './response'
export type { ResponseConfig, ResponseTransformer, ResponseMetadata, StandardResponse } from './response'

import { createErrorMiddleware } from './error'

/**
 * Default middleware configuration
 */
export const defaultMiddlewareConfig = {
  development: process.env.NODE_ENV === 'development',
  enableLogging: true,
  enableRequestId: true,
  enablePerformance: true,
  logger: console
}

/**
 * Create and configure middleware
 */
export const errorMiddleware = createErrorMiddleware(defaultMiddlewareConfig)

/**
 * Express middleware functions
 */
export const middleware = {
  errorHandler: errorMiddleware.handleError,
  logRequest: errorMiddleware.logRequest,
  monitorPerformance: errorMiddleware.monitorPerformance,
  addRequestId: errorMiddleware.addRequestId,
  healthCheck: errorMiddleware.healthCheck,
  notFound: notFoundHandler
}

/**
 * Complete middleware chain
 */
export const middlewareChain = errorMiddleware.createMiddlewareChain()

/**
 * Middleware utilities
 */
export const middlewareUtils = {
  /**
   * Create custom error middleware
   */
  createCustom: (config?: typeof defaultMiddlewareConfig) => {
    return createErrorMiddleware(config)
  },

  /**
   * Add custom error handler
   */
  addErrorHandler: (code: string, handler: any) => {
    const middleware = createErrorMiddleware()
    return middleware
  },

  /**
   * Enable/disable features
   */
  configure: (features: {
    logging?: boolean
    requestId?: boolean
    performance?: boolean
    healthCheck?: boolean
  }) => {
    return createErrorMiddleware({
      ...defaultMiddlewareConfig,
      enableLogging: features.logging,
      enableRequestId: features.requestId,
      enablePerformance: features.performance
    })
  }
}