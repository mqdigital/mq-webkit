import { promises as fs } from 'fs'
import path from 'path'
import { z } from 'zod'

export interface ConfigServiceConfig {
  /** Configuration file paths */
  configPaths: string[]
  /** Enable configuration caching */
  enableCaching: boolean
  /** Cache size limit */
  cacheSizeLimit: number
  /** Cache TTL in milliseconds */
  cacheTTL: number
  /** Enable configuration validation */
  enableValidation: boolean
  /** Enable environment variable substitution */
  enableEnvSubstitution: true
  /** Enable configuration inheritance */
  enableInheritance: true
  /** Enable configuration hot reload */
  enableHotReload: boolean
  /** Enable configuration schema validation */
  enableSchemaValidation: true
  /** Enable configuration migration */
  enableMigration: true
  /** Default configuration format */
  defaultFormat: 'json' | 'yaml' | 'toml' | 'js'
  /** Environment prefix */
  envPrefix?: string
  /** Custom logger */
  logger?: {
    info: (message: string, meta?: any) => void
    warn: (message: string, meta?: any) => void
    error: (message: string, meta?: any) => void
    debug: (message: string, meta?: any) => void
  }
}

export interface Configuration {
  /** Project name */
  name: string
  /** Project version */
  version: string
  /** Project description */
  description?: string
  /** Environment */
  environment: 'development' | 'staging' | 'production'
  /** Server configuration */
  server: {
    port: number
    host: string
    cors: {
      origin: string | string[]
      methods: string[]
      allowedHeaders: string[]
      exposedHeaders: string[]
      credentials: boolean
      maxAge: number
    }
    rateLimit: {
      windowMs: number
      max: number
    }
    compression: boolean
    trustProxy: boolean
  }
  /** Database configuration */
  database: {
    type: 'file' | 'postgresql' | 'mysql' | 'mongodb' | 'redis'
    url?: string
    host?: string
    port?: number
    database?: string
    username?: string
    password?: string
    options?: Record<string, any>
  }
  /** Storage configuration */
  storage: {
    type: 'file' | 's3' | 'azure' | 'gcs'
    basePath: string
    enableCompression: boolean
    enableEncryption: boolean
    enableVersioning: boolean
    enableBackups: boolean
    backupInterval: number
    maxFileSize: number
    maxVersions: number
  }
  **Template engine configuration**
  template: {
    engine: 'handlebars' | 'ejs' | 'nunjucks'
    paths: string[]
    cache: boolean
    compression: boolean
    minification: boolean
  }
  **Module configuration**
  modules: {
    registryPaths: string[]
    enableCaching: boolean
    enableHotReload: boolean
    enableIsolation: boolean
    enableSandboxing: boolean
  }
  **Security configuration**
  security: {
    enableHTTPS: boolean
    enableHelmet: boolean
    enableCSRF: boolean
    enableXSS: boolean
    enableCORS: boolean
    sessionSecret: string
    jwtSecret: string
    bcryptRounds: number
    rateLimit: {
      windowMs: number
      max: number
    }
  }
  **Logging configuration**
  logging: {
    level: 'error' | 'warn' | 'info' | 'debug'
    format: 'json' | 'text'
    destination: 'console' | 'file' | 'both'
    filePath?: string
    maxFiles: number
    maxSize: string
  }
  **Analytics configuration**
  analytics: {
    enabled: boolean
    provider: 'google' | 'plausible' | 'custom'
    trackingId?: string
    apiEndpoint?: string
    customEvents: boolean
  }
  **SEO configuration**
  seo: {
    title: string
    description: string
    keywords: string[]
    author: string
    ogImage: string
    twitterHandle: string
    favicon: string
    robots: string
  }
  **Performance configuration**
  performance: {
    enableCaching: boolean
    enableCompression: boolean
    enableMinification: boolean
    enableBundling: boolean
    cacheTTL: number
    cdnUrl?: string
  }
  **Features configuration**
  features: {
    search: boolean
    rss: boolean
    sitemap: boolean
    newsletter: boolean
    comments: boolean
    analytics: boolean
    chat: boolean
    forms: boolean
  }
  **Custom configuration**
  custom: Record<string, any>
}

export interface ConfigMigration {
  /** Migration version */
  version: string
  /** Migration description */
  description: string
  /** Migration function */
  migrate: (config: any) => any
  /** Rollback function */
  rollback?: (config: any) => any
}

export interface ConfigSchema {
  /** Schema version */
  version: string
  /** JSON Schema definition */
  schema: any
  **Validation function**
  validate?: (config: any) => boolean
  **Transformation function**
  transform?: (config: any) => any
}

export interface ConfigResult<T = any> {
  /** Success status */
  success: boolean
  /** Result data */
  data?: T
  /** Error message */
  error?: string
  /** Metadata */
  metadata?: {
    loadTime: number
    cacheHit: boolean
    configFile?: string
    configVersion?: string
    validationErrors?: string[]
  }
}

export class ConfigService {
  private config: ConfigServiceConfig
  private cache: Map<string, { config: Configuration; timestamp: number; ttl: number }> = new Map()
  private configs: Map<string, Configuration> = new Map()
  private schemas: Map<string, ConfigSchema> = new Map()
  private migrations: Map<string, ConfigMigration[]> = new Map()
  private hotReloadTimer?: NodeJS.Timeout

  constructor(config: ConfigServiceConfig) {
    this.config = {
      configPaths: ['./config', './'],
      enableCaching: true,
      cacheSizeLimit: 50,
      cacheTTL: 300000, // 5 minutes
      enableValidation: true,
      enableEnvSubstitution: true,
      enableInheritance: true,
      enableHotReload: false,
      enableSchemaValidation: true,
      enableMigration: true,
      defaultFormat: 'json',
      envPrefix: 'APP_',
      logger: console,
      ...config
    }

    this.initializeDefaultConfiguration()
    this.initializeSchemas()
    this.initializeMigrations()
    this.initializeHotReload()
  }

  /**
   * Initialize default configuration
   */
  private initializeDefaultConfiguration(): void {
    const defaultConfig: Configuration = {
      name: 'My App',
      version: '1.0.0',
      description: 'A web application',
      environment: 'development',
      server: {
        port: 3000,
        host: 'localhost',
        cors: {
          origin: '*',
          methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
          allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
          exposedHeaders: ['X-RateLimit-Limit', 'X-RateLimit-Remaining', 'X-RateLimit-Reset'],
          credentials: false,
          maxAge: 86400
        },
        rateLimit: {
          windowMs: 15 * 60 * 1000, // 15 minutes
          max: 100
        },
        compression: true,
        trustProxy: true
      },
      database: {
        type: 'file',
        basePath: './data'
      },
      storage: {
        type: 'file',
        basePath: './data',
        enableCompression: true,
        enableEncryption: false,
        enableVersioning: true,
        enableBackups: true,
        backupInterval: 60 * 60 * 1000, // 1 hour
        maxFileSize: 50 * 1024 * 1024, // 50MB
        maxVersions: 10
      },
      template: {
        engine: 'handlebars',
        paths: ['./templates'],
        cache: true,
        compression: true,
        minification: false
      },
      modules: {
        registryPaths: ['./modules', './node_modules'],
        enableCaching: true,
        enableHotReload: false,
        enableIsolation: true,
        enableSandboxing: true
      },
      security: {
        enableHTTPS: false,
        enableHelmet: true,
        enableCSRF: true,
        enableXSS: true,
        enableCORS: true,
        sessionSecret: 'your-secret-key-here',
        jwtSecret: 'your-jwt-secret-here',
        bcryptRounds: 12,
        rateLimit: {
          windowMs: 15 * 60 * 1000, // 15 minutes
          max: 100
        }
      },
      logging: {
        level: 'info',
        format: 'json',
        destination: 'console',
        maxFiles: 5,
        maxSize: '10m'
      },
      analytics: {
        enabled: false,
        provider: 'google'
      },
      seo: {
        title: 'My App',
        description: 'A web application',
        keywords: ['web', 'app', 'nodejs'],
        author: 'Your Name',
        ogImage: '/images/og-image.jpg',
        twitterHandle: '@yourhandle',
        favicon: '/favicon.ico',
        robots: 'index, follow'
      },
      performance: {
        enableCaching: true,
        enableCompression: true,
        enableMinification: true,
        enableBundling: true,
        cacheTTL: 300000 // 5 minutes
      },
      features: {
        search: true,
        rss: true,
        sitemap: true,
        newsletter: false,
        comments: false,
        analytics: false,
        chat: false,
        forms: true
      },
      custom: {}
    }

    this.configs.set('default', defaultConfig)
  }

  /**
   * Initialize schemas
   */
  private initializeSchemas(): void {
    // Add default schema
    this.schemas.set('1.0.0', {
      version: '1.0.0',
      schema: {
        type: 'object',
        properties: {
          name: { type: 'string', minLength: 1 },
          version: { type: 'string', pattern: '^\\d+\\.\\d+\\.\\d+$' },
          environment: { enum: ['development', 'staging', 'production'] },
          server: {
            type: 'object',
            properties: {
              port: { type: 'number', minimum: 1, maximum: 65535 },
              host: { type: 'string' }
            }
          }
        },
        required: ['name', 'version', 'environment']
      }
    })
  }

  /**
   * Initialize migrations
   */
  private initializeMigrations(): void {
    this.migrations.set('1.0.0', [
      {
        version: '1.0.0',
        description: 'Initial configuration structure',
        migrate: (config: any) => config
      }
    ])
  }

  /**
   * Initialize hot reload
   */
  private initializeHotReload(): void {
    if (this.config.enableHotReload) {
      this.hotReloadTimer = setInterval(() => {
        this.hotReloadConfigs().catch(error => {
          this.config.logger?.error('Hot reload failed', error)
        })
      }, 5000) // Check every 5 seconds
    }
  }

  /**
   * Hot reload configurations
   */
  private async hotReloadConfigs(): Promise<void> {
    try {
      for (const configPath of this.config.configPaths) {
        await this.loadConfigsFromPath(configPath)
      }
    } catch (error) {
      this.config.logger?.error('Hot reload failed', error)
    }
  }

  /**
   * Load configurations from path
   */
  private async loadConfigsFromPath(configPath: string): Promise<void> {
    try {
      if (!(await fs.access(configPath).catch(() => false))) {
        return
      }

      const entries = await fs.readdir(configPath, { withFileTypes: true })

      for (const entry of entries) {
        if (entry.isFile() && entry.name.endsWith('.json')) {
          const filePath = path.join(configPath, entry.name)
          await this.loadConfigFile(filePath, entry.name.replace('.json', ''))
        }
      }
    } catch (error) {
      this.config.logger?.warn(`Failed to load configs from path: ${configPath}`, error)
    }
  }

  /**
   * Load configuration file
   */
  private async loadConfigFile(filePath: string, configName: string): Promise<void> {
    try {
      const fileData = await fs.readFile(filePath, 'utf-8')
      let config: any = JSON.parse(fileData)

      // Substitute environment variables
      if (this.config.enableEnvSubstitution) {
        config = this.substituteEnvVars(config)
      }

      // Apply inheritance
      if (this.config.enableInheritance) {
        config = this.applyInheritance(config)
      }

      // Apply migrations
      if (this.config.enableMigration) {
        config = this.applyMigrations(config, configName)
      }

      // Validate configuration
      if (this.config.enableValidation) {
        const validation = this.validateConfig(config)
        if (!validation.valid) {
          throw new Error(`Configuration validation failed: ${validation.errors.join(', ')}`)
        }
      }

      this.configs.set(configName, config)
      this.config.logger?.debug('Configuration loaded', { configName, filePath })
    } catch (error) {
      this.config.logger?.warn(`Failed to load config file: ${filePath}`, error)
    }
  }

  /**
   * Substitute environment variables
   */
  private substituteEnvVars(obj: any): any {
    if (typeof obj === 'string') {
      // Replace ${VAR_NAME} or $VAR_NAME patterns
      return obj.replace(/\$\{?(\w+)\}?/g, (match, varName) => {
        const envVar = this.config.envPrefix ? `${this.config.envPrefix}${varName}` : varName
        return process.env[envVar] || match
      })
    } else if (Array.isArray(obj)) {
      return obj.map(item => this.substituteEnvVars(item))
    } else if (obj && typeof obj === 'object') {
      const result: any = {}
      for (const [key, value] of Object.entries(obj)) {
        result[key] = this.substituteEnvVars(value)
      }
      return result
    }
    return obj
  }

  /**
   * Apply configuration inheritance
   */
  private applyInheritance(config: any): any {
    if (config.extends && typeof config.extends === 'string') {
      const parentConfig = this.configs.get(config.extends)
      if (parentConfig) {
        const merged = this.mergeDeep(parentConfig, config)
        delete merged.extends
        return merged
      }
    }
    return config
  }

  /**
   * Apply migrations
   */
  private applyMigrations(config: any, configName: string): any {
    const migrations = this.migrations.get(configName) || []
    for (const migration of migrations) {
      try {
        config = migration.migrate(config)
      } catch (error) {
        this.config.logger?.error(`Migration failed: ${migration.version}`, error)
      }
    }
    return config
  }

  /**
   * Validate configuration
   */
  private validateConfig(config: any): { valid: boolean; errors: string[] } {
    const errors: string[] = []

    // Schema validation
    if (this.config.enableSchemaValidation) {
      const schema = this.schemas.get('1.0.0')
      if (schema) {
        try {
          if (schema.validate) {
            if (!schema.validate(config)) {
              errors.push('Schema validation failed')
            }
          }
        } catch (error) {
          errors.push(`Schema validation error: ${error}`)
        }
      }
    }

    // Type validation
    if (typeof config !== 'object' || config === null) {
      errors.push('Configuration must be an object')
      return { valid: false, errors }
    }

    // Required fields validation
    const requiredFields = ['name', 'version', 'environment']
    for (const field of requiredFields) {
      if (!config[field]) {
        errors.push(`Missing required field: ${field}`)
      }
    }

    return { valid: errors.length === 0, errors }
  }

  /**
   * Deep merge objects
   */
  private mergeDeep(target: any, source: any): any {
    const output = { ...target }

    if (typeof target === 'object' && typeof source === 'object') {
      for (const key in source) {
        if (source[key] instanceof Object && key in target) {
          output[key] = this.mergeDeep(target[key], source[key])
        } else {
          output[key] = source[key]
        }
      }
    }

    return output
  }

  /**
   * Get configuration cache key
   */
  private getCacheKey(configName: string): string {
    return `config:${configName}`
  }

  /**
   * Add to cache
   */
  private addToCache(key: string, config: Configuration): void {
    if (!this.config.enableCaching) return

    // Remove oldest entries if cache is full
    if (this.cache.size >= this.config.cacheSizeLimit) {
      const oldestKey = this.cache.keys().next().value
      this.cache.delete(oldestKey)
    }

    this.cache.set(key, {
      config,
      timestamp: Date.now(),
      ttl: this.config.cacheTTL
    })
  }

  /**
   * Get from cache
   */
  private getFromCache(key: string): Configuration | null {
    if (!this.config.enableCaching) return null

    const cached = this.cache.get(key)
    if (!cached) return null

    if (Date.now() - cached.timestamp > cached.ttl) {
      this.cache.delete(key)
      return null
    }

    return cached.config
  }

  /**
   * Get configuration
   */
  public async getConfig(configName: string = 'default'): Promise<ConfigResult<Configuration>> {
    const startTime = Date.now()

    try {
      // Check cache first
      const cacheKey = this.getCacheKey(configName)
      const cached = this.getFromCache(cacheKey)
      if (cached) {
        return {
          success: true,
          data: cached,
          metadata: {
            loadTime: Date.now() - startTime,
            cacheHit: true,
            configName,
            configVersion: cached.version
          }
        }
      }

      // Load configuration
      const config = this.configs.get(configName)
      if (!config) {
        throw new Error(`Configuration '${configName}' not found`)
      }

      // Validate configuration
      if (this.config.enableValidation) {
        const validation = this.validateConfig(config)
        if (!validation.valid) {
          throw new Error(`Configuration validation failed: ${validation.errors.join(', ')}`)
        }
      }

      // Add to cache
      this.addToCache(cacheKey, config)

      const loadTime = Date.now() - startTime

      return {
        success: true,
        data: config,
        metadata: {
          loadTime,
          cacheHit: false,
          configName,
          configVersion: config.version,
          validationErrors: []
        }
      }
    } catch (error) {
      const loadTime = Date.now() - startTime
      this.config.logger?.error('Failed to get configuration', { configName, error, loadTime })

      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      }
    }
  }

  /**
   * Set configuration
   */
  public async setConfig(configName: string, config: Partial<Configuration>): Promise<ConfigResult<Configuration>> {
    const startTime = Date.now()

    try {
      // Get existing config or default
      const existing = this.configs.get(configName) || this.configs.get('default')!
      const newConfig = this.mergeDeep(existing, config)

      // Validate configuration
      if (this.config.enableValidation) {
        const validation = this.validateConfig(newConfig)
        if (!validation.valid) {
          throw new Error(`Configuration validation failed: ${validation.errors.join(', ')}`)
        }
      }

      // Save configuration
      this.configs.set(configName, newConfig)

      // Update cache
      this.addToCache(this.getCacheKey(configName), newConfig)

      // Save to file
      const configPath = this.config.configPaths[0] || './config'
      const configFilePath = path.join(configPath, `${configName}.json`)
      await fs.mkdir(configPath, { recursive: true })
      await fs.writeFile(configFilePath, JSON.stringify(newConfig, null, 2))

      const loadTime = Date.now() - startTime

      this.config.logger?.info('Configuration saved', { configName, loadTime })

      return {
        success: true,
        data: newConfig,
        metadata: {
          loadTime,
          cacheHit: false,
          configName,
          configVersion: newConfig.version,
          configFile: configFilePath
        }
      }
    } catch (error) {
      const loadTime = Date.now() - startTime
      this.config.logger?.error('Failed to set configuration', { configName, error, loadTime })

      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      }
    }
  }

  /**
   * Get configuration value
   */
  public async getConfigValue<T = any>(configName: string, key: string): Promise<ConfigResult<T>> {
    try {
      const configResult = await this.getConfig(configName)
      if (!configResult.success) {
        return configResult
      }

      const value = this.getNestedValue(configResult.data!, key)
      return {
        success: true,
        data: value
      }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      }
    }
  }

  /**
   * Set configuration value
   */
  public async setConfigValue(configName: string, key: string, value: any): Promise<ConfigResult<void>> {
    try {
      const configResult = await this.getConfig(configName)
      if (!configResult.success) {
        return { success: false, error: configResult.error }
      }

      const config = configResult.data!
      this.setNestedValue(config, key, value)

      return await this.setConfig(configName, config)
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      }
    }
  }

  /**
   * Get nested value
   */
  private getNestedValue(obj: any, key: string): any {
    return key.split('.').reduce((current, k) => current?.[k], obj)
  }

  /**
   * Set nested value
   */
  private setNestedValue(obj: any, key: string, value: any): void {
    const keys = key.split('.')
    const lastKey = keys.pop()!

    let current = obj
    for (const k of keys) {
      if (!(k in current) || typeof current[k] !== 'object') {
        current[k] = {}
      }
      current = current[k]
    }

    current[lastKey] = value
  }

  /**
   * List configurations
   */
  public async listConfigs(): Promise<ConfigResult<string[]>> {
    const startTime = Date.now()

    try {
      const configs = Array.from(this.configs.keys())
      const loadTime = Date.now() - startTime

      return {
        success: true,
        data: configs,
        metadata: {
          loadTime,
          cacheHit: false,
          configName: 'list',
          configVersion: '1.0.0'
        }
      }
    } catch (error) {
      const loadTime = Date.now() - startTime
      this.config.logger?.error('Failed to list configurations', { error, loadTime })

      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      }
    }
  }

  /**
   * Add schema
   */
  public addSchema(version: string, schema: ConfigSchema): void {
    this.schemas.set(version, schema)
  }

  /**
   * Add migration
   */
  public addMigration(configName: string, migration: ConfigMigration): void {
    if (!this.migrations.has(configName)) {
      this.migrations.set(configName, [])
    }
    this.migrations.get(configName)!.push(migration)
  }

  /**
   * Clear cache
   */
  public clearCache(): void {
    this.cache.clear()
  }

  /**
   * Get service statistics
   */
  public getStats(): {
    configCount: number
    cacheSize: number
    schemaCount: number
    migrationCount: number
  } {
    let migrationCount = 0
    for (const migrations of this.migrations.values()) {
      migrationCount += migrations.length
    }

    return {
      configCount: this.configs.size,
      cacheSize: this.cache.size,
      schemaCount: this.schemas.size,
      migrationCount
    }
  }

  /**
   * Destroy service instance
   */
  public destroy(): void {
    this.clearCache()
    this.configs.clear()
    this.schemas.clear()
    this.migrations.clear()
    if (this.hotReloadTimer) {
      clearInterval(this.hotReloadTimer)
    }
  }
}

/**
 * Create config service instance
 */
export function createConfigService(config?: Partial<ConfigServiceConfig>): ConfigService {
  return new ConfigService({
    configPaths: ['./config', './'],
    enableCaching: true,
    cacheSizeLimit: 50,
    cacheTTL: 300000,
    enableValidation: true,
    enableEnvSubstitution: true,
    enableInheritance: true,
    enableHotReload: false,
    enableSchemaValidation: true,
    enableMigration: true,
    defaultFormat: 'json',
    envPrefix: 'APP_',
    logger: console,
    ...config
  })
}