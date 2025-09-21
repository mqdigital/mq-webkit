import type { Request, Response, NextFunction } from 'express'

export interface ResponseConfig {
  /** Enable response compression */
  enableCompression: boolean
  /** Enable response caching */
  enableCaching: boolean
  /** Enable response formatting */
  enableFormatting: boolean
  /** Enable response validation */
  enableValidation: boolean
  /** Enable response timing */
  enableTiming: boolean
  /** Enable response versioning */
  enableVersioning: boolean
  /** Default API version */
  defaultVersion: string
  /** Enable CORS */
  enableCORS: boolean
  /** CORS configuration */
  cors?: {
    origin: string | string[]
    methods: string[]
    allowedHeaders: string[]
    exposedHeaders: string[]
    credentials: boolean
    maxAge: number
  }
  /** Enable security headers */
  enableSecurityHeaders: boolean
  /** Security headers configuration */
  securityHeaders?: {
    contentSecurityPolicy?: string
    strictTransportSecurity?: string
    xFrameOptions?: string
    xContentTypeOptions?: string
    xXSSProtection?: string
    referrerPolicy?: string
  }
  /** Enable response transformation */
  enableTransformation: boolean
  /** Response transformers */
  transformers?: ResponseTransformer[]
  /** Enable response sanitization */
  enableSanitization: boolean
  /** Sanitizer function */
  sanitizer?: (data: any) => any
  /** Enable response logging */
  enableLogging: boolean
  /** Enable response metrics */
  enableMetrics: boolean
  /** Custom response format */
  customFormat?: (data: any, req: Request) => any
}

export interface ResponseTransformer {
  name: string
  transform: (data: any, req: Request) => any
  priority: number
}

export interface ResponseMetadata {
  timestamp: string
  requestId?: string
  version: string
  duration?: number
  cacheStatus?: 'hit' | 'miss' | 'stale'
  compressed: boolean
  size: number
  statusCode: number
}

export interface StandardResponse<T = any> {
  success: boolean
  data?: T
  error?: {
    code: string
    message: string
    details?: any
  }
  meta?: {
    pagination?: {
      page: number
      limit: number
      total: number
      totalPages: number
      hasNext: boolean
      hasPrev: boolean
    }
    filters?: Record<string, any>
    sort?: Record<string, any>
    search?: string
  }
  metadata: ResponseMetadata
}

export class ResponseMiddleware {
  private config: ResponseConfig
  private transformers: Map<string, ResponseTransformer> = new Map()

  constructor(config: ResponseConfig) {
    this.config = {
      enableCompression: true,
      enableCaching: true,
      enableFormatting: true,
      enableValidation: true,
      enableTiming: true,
      enableVersioning: true,
      defaultVersion: '1.0.0',
      enableCORS: true,
      enableSecurityHeaders: true,
      enableTransformation: true,
      enableSanitization: true,
      enableLogging: true,
      enableMetrics: true,
      cors: {
        origin: '*',
        methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
        allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
        exposedHeaders: ['X-RateLimit-Limit', 'X-RateLimit-Remaining', 'X-RateLimit-Reset'],
        credentials: false,
        maxAge: 86400
      },
      securityHeaders: {
        contentSecurityPolicy: "default-src 'self'",
        strictTransportSecurity: 'max-age=31536000; includeSubDomains',
        xFrameOptions: 'DENY',
        xContentTypeOptions: 'nosniff',
        xXSSProtection: '1; mode=block',
        referrerPolicy: 'strict-origin-when-cross-origin'
      },
      ...config
    }

    this.initializeTransformers()
  }

  /**
   * Initialize default transformers
   */
  private initializeTransformers(): void {
    // Add default transformers
    this.addTransformer({
      name: 'snake_case',
      transform: this.transformSnakeCase,
      priority: 1
    })

    this.addTransformer({
      name: 'camelCase',
      transform: this.transformCamelCase,
      priority: 2
    })

    this.addTransformer({
      name: 'date_format',
      transform: this.transformDates,
      priority: 3
    })

    this.addTransformer({
      name: 'null_undefined',
      transform: this.transformNullUndefined,
      priority: 4
    })
  }

  /**
   * Add response transformer
   */
  public addTransformer(transformer: ResponseTransformer): void {
    this.transformers.set(transformer.name, transformer)
  }

  /**
   * Remove response transformer
   */
  public removeTransformer(name: string): void {
    this.transformers.delete(name)
  }

  /**
   * Transform response data
   */
  private transformData(data: any, req: Request): any {
    if (!this.config.enableTransformation) return data

    let transformed = data

    // Apply transformers in priority order
    const sortedTransformers = Array.from(this.transformers.values())
      .sort((a, b) => a.priority - b.priority)

    for (const transformer of sortedTransformers) {
      try {
        transformed = transformer.transform(transformed, req)
      } catch (error) {
        console.error(`Transformer ${transformer.name} failed:`, error)
      }
    }

    return transformed
  }

  /**
   * Transform to snake_case
   */
  private transformSnakeCase(data: any): any {
    if (typeof data !== 'object' || data === null) return data

    if (Array.isArray(data)) {
      return data.map(item => this.transformSnakeCase(item))
    }

    const result: any = {}
    for (const [key, value] of Object.entries(data)) {
      const snakeKey = key.replace(/([A-Z])/g, '_$1').toLowerCase()
      result[snakeKey] = this.transformSnakeCase(value)
    }

    return result
  }

  /**
   * Transform to camelCase
   */
  private transformCamelCase(data: any): any {
    if (typeof data !== 'object' || data === null) return data

    if (Array.isArray(data)) {
      return data.map(item => this.transformCamelCase(item))
    }

    const result: any = {}
    for (const [key, value] of Object.entries(data)) {
      const camelKey = key.replace(/_([a-z])/g, (_, letter) => letter.toUpperCase())
      result[camelKey] = this.transformCamelCase(value)
    }

    return result
  }

  /**
   * Transform dates to ISO format
   */
  private transformDates(data: any): any {
    if (typeof data !== 'object' || data === null) return data

    if (Array.isArray(data)) {
      return data.map(item => this.transformDates(item))
    }

    const result: any = {}
    for (const [key, value] of Object.entries(data)) {
      if (value instanceof Date) {
        result[key] = value.toISOString()
      } else {
        result[key] = this.transformDates(value)
      }
    }

    return result
  }

  /**
   * Transform null and undefined values
   */
  private transformNullUndefined(data: any): any {
    if (data === undefined || data === null) return null
    if (Array.isArray(data)) return data.map(item => this.transformNullUndefined(item))
    if (typeof data === 'object') {
      const result: any = {}
      for (const [key, value] of Object.entries(data)) {
        if (value !== undefined) {
          result[key] = this.transformNullUndefined(value)
        }
      }
      return result
    }
    return data
  }

  /**
   * Sanitize response data
   */
  private sanitizeData(data: any): any {
    if (!this.config.enableSanitization) return data

    if (this.config.sanitizer) {
      return this.config.sanitizer(data)
    }

    // Default sanitization
    return this.defaultSanitize(data)
  }

  /**
   * Default sanitization
   */
  private defaultSanitize(data: any): any {
    if (typeof data !== 'object' || data === null) return data

    if (Array.isArray(data)) {
      return data.map(item => this.defaultSanitize(item))
    }

    const result: any = {}
    const sensitiveFields = ['password', 'token', 'secret', 'key', 'creditCard', 'ssn']

    for (const [key, value] of Object.entries(data)) {
      if (sensitiveFields.some(field => key.toLowerCase().includes(field))) {
        result[key] = '***REDACTED***'
      } else {
        result[key] = this.defaultSanitize(value)
      }
    }

    return result
  }

  /**
   * Format response data
   */
  private formatResponse(data: any, req: Request, meta?: any): StandardResponse {
    if (this.config.customFormat) {
      return this.config.customFormat(data, req)
    }

    const metadata: ResponseMetadata = {
      timestamp: new Date().toISOString(),
      requestId: req.headers['x-request-id'] as string,
      version: this.config.enableVersioning ?
        (req.headers['api-version'] as string || this.config.defaultVersion) :
        this.config.defaultVersion,
      compressed: false,
      size: 0,
      statusCode: 200
    }

    // Add timing if enabled
    if (this.config.enableTiming && req.startTime) {
      metadata.duration = Date.now() - req.startTime
    }

    // Add cache status if enabled
    if (this.config.enableCaching && req.cacheStatus) {
      metadata.cacheStatus = req.cacheStatus
    }

    return {
      success: true,
      data: data,
      meta,
      metadata
    }
  }

  /**
   * Set CORS headers
   */
  private setCORSHeaders(res: Response): void {
    if (!this.config.enableCORS || !this.config.cors) return

    const cors = this.config.cors
    res.set({
      'Access-Control-Allow-Origin': Array.isArray(cors.origin) ? cors.origin.join(',') : cors.origin,
      'Access-Control-Allow-Methods': cors.methods.join(','),
      'Access-Control-Allow-Headers': cors.allowedHeaders.join(','),
      'Access-Control-Expose-Headers': cors.exposedHeaders.join(','),
      'Access-Control-Allow-Credentials': cors.credentials.toString(),
      'Access-Control-Max-Age': cors.maxAge.toString()
    })
  }

  /**
   * Set security headers
   */
  private setSecurityHeaders(res: Response): void {
    if (!this.config.enableSecurityHeaders || !this.config.securityHeaders) return

    const headers = this.config.securityHeaders
    const securityHeaders: Record<string, string> = {}

    if (headers.contentSecurityPolicy) {
      securityHeaders['Content-Security-Policy'] = headers.contentSecurityPolicy
    }
    if (headers.strictTransportSecurity) {
      securityHeaders['Strict-Transport-Security'] = headers.strictTransportSecurity
    }
    if (headers.xFrameOptions) {
      securityHeaders['X-Frame-Options'] = headers.xFrameOptions
    }
    if (headers.xContentTypeOptions) {
      securityHeaders['X-Content-Type-Options'] = headers.xContentTypeOptions
    }
    if (headers.xXSSProtection) {
      securityHeaders['X-XSS-Protection'] = headers.xXSSProtection
    }
    if (headers.referrerPolicy) {
      securityHeaders['Referrer-Policy'] = headers.referrerPolicy
    }

    res.set(securityHeaders)
  }

  /**
   * Log response
   */
  private logResponse(req: Request, res: Response, data: any): void {
    if (!this.config.enableLogging) return

    console.log('[Response]', {
      method: req.method,
      url: req.url,
      statusCode: res.statusCode,
      duration: req.startTime ? Date.now() - req.startTime : undefined,
      size: JSON.stringify(data).length,
      requestId: req.headers['x-request-id']
    })
  }

  /**
   * Handle OPTIONS requests
   */
  private handleOptions(req: Request, res: Response, next: NextFunction): void {
    if (req.method === 'OPTIONS') {
      this.setCORSHeaders(res)
      res.status(204).end()
      return
    }
    next()
  }

  /**
   * Response formatting middleware
   */
  public formatResponse = (req: Request, res: Response, next: NextFunction): void => {
    // Store original json method
    const originalJson = res.json

    // Override json method
    res.json = function(data: any) {
      // Get the middleware instance
      const middleware = (res as any).responseMiddleware as ResponseMiddleware

      if (middleware) {
        // Set headers
        middleware.setCORSHeaders(res)
        middleware.setSecurityHeaders(res)

        // Transform and sanitize data
        let transformedData = middleware.transformData(data, req)
        transformedData = middleware.sanitizeData(transformedData)

        // Format response
        const formatted = middleware.formatResponse(transformedData, req)

        // Update metadata
        formatted.metadata.statusCode = res.statusCode
        formatted.metadata.size = JSON.stringify(formatted).length

        // Log response
        middleware.logResponse(req, res, formatted)

        // Send formatted response
        return originalJson.call(this, formatted)
      }

      return originalJson.call(this, data)
    }.bind(res)

    // Attach middleware instance to response
    ;(res as any).responseMiddleware = this

    next()
  }

  /**
   * CORS middleware
   */
  public cors = (req: Request, res: Response, next: NextFunction): void => {
    this.handleOptions(req, res, next)
  }

  /**
   * Security headers middleware
   */
  public securityHeaders = (req: Request, res: Response, next: NextFunction): void => {
    this.setSecurityHeaders(res)
    next()
  }

  /**
   * Response timing middleware
   */
  public timing = (req: Request, res: Response, next: NextFunction): void {
    if (this.config.enableTiming) {
      req.startTime = Date.now()
    }
    next()
  }

  /**
   * Create response middleware with custom configuration
   */
  public createMiddleware(config?: Partial<ResponseConfig>): ResponseMiddleware {
    return new ResponseMiddleware({ ...this.config, ...config })
  }
}

/**
 * Create response middleware with default configuration
 */
export function createResponseMiddleware(config?: Partial<ResponseConfig>): ResponseMiddleware {
  return new ResponseMiddleware(config || {})
}

/**
 * Express request type extension
 */
declare global {
  namespace Express {
    interface Request {
      startTime?: number
      cacheStatus?: 'hit' | 'miss' | 'stale'
    }
  }
}

/**
 * Response utilities
 */
export const responseUtils = {
  /**
   * Send success response
   */
  success: (res: Response, data: any, meta?: any) => {
    res.json({
      success: true,
      data,
      meta
    })
  },

  /**
   * Send error response
   */
  error: (res: Response, code: string, message: string, details?: any) => {
    res.status(400).json({
      success: false,
      error: {
        code,
        message,
        details
      }
    })
  },

  /**
   * Send paginated response
   */
  paginated: (res: Response, data: any, pagination: any) => {
    res.json({
      success: true,
      data,
      meta: {
        pagination
      }
    })
  }
}