import { promises as fs } from 'fs'
import path from 'path'
import { z } from 'zod'

export interface ModuleConfig {
  /** Module registry paths */
  registryPaths: string[]
  /** Enable module caching */
  enableCaching: boolean
  /** Cache size limit */
  cacheSizeLimit: number
  /** Cache TTL in milliseconds */
  cacheTTL: number
  /** Enable module validation */
  enableValidation: boolean
  /** Enable module dependencies */
  enableDependencies: true
  /** Enable module versioning */
  enableVersioning: true
  /** Enable module hot reload */
  enableHotReload: boolean
  /** Enable module isolation */
  enableIsolation: boolean
  /** Enable module sandboxing */
  enableSandboxing: boolean
  /** Enable module analytics */
  enableAnalytics: boolean
  /** Default module API version */
  defaultAPIVersion: string
  /** Custom logger */
  logger?: {
    info: (message: string, meta?: any) => void
    warn: (message: string, meta?: any) => void
    error: (message: string, meta?: any) => void
    debug: (message: string, meta?: any) => void
  }
}

export interface ModuleManifest {
  /** Module name */
  name: string
  /** Module version */
  version: string
  /** Module description */
  description: string
  /** Module author */
  author: string
  /** Module license */
  license: string
  /** Module homepage */
  homepage?: string
  /** Module repository */
  repository?: string
  /** Module keywords */
  keywords: string[]
  /** Module categories */
  categories: string[]
  /** Module dependencies */
  dependencies: ModuleDependency[]
  /** Module compatibility */
  compatibility: {
    engines: string[]
    os: string[]
    architectures: string[]
  }
  /** Module features */
  features: ModuleFeature[]
  /** Module configuration schema */
  configSchema?: any
  /** Module API endpoints */
  apiEndpoints: APIEndpoint[]
  /** Module templates */
  templates: ModuleTemplate[]
  /** Module assets */
  assets: ModuleAsset[]
  /** Module hooks */
  hooks: ModuleHook[]
  /** Module lifecycle scripts */
  lifecycle: ModuleLifecycle
}

export interface ModuleDependency {
  /** Dependency name */
  name: string
  /** Dependency version range */
  version: string
  /** Dependency type */
  type: 'required' | 'optional' | 'peer' | 'dev'
  /** Is dependency installed */
  installed?: boolean
}

export interface ModuleFeature {
  /** Feature name */
  name: string
  /** Feature description */
  description: string
  /** Feature enabled */
  enabled: boolean
  /** Feature configuration */
  config?: Record<string, any>
}

export interface APIEndpoint {
  /** Endpoint path */
  path: string
  /** HTTP methods */
  methods: ('GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH' | 'OPTIONS')[]
  /** Endpoint handler */
  handler: string
  /** Endpoint middleware */
  middleware?: string[]
  /** Endpoint validation schema */
  validation?: any
  /** Endpoint rate limiting */
  rateLimit?: {
    windowMs: number
    max: number
  }
  /** Endpoint caching */
  cache?: {
    ttl: number
    keyGenerator?: string
  }
  /** Endpoint permissions */
  permissions?: string[]
}

export interface ModuleTemplate {
  /** Template name */
  name: string
  /** Template type */
  type: 'page' | 'component' | 'layout' | 'partial'
  /** Template path */
  path: string
  /** Template engine */
  engine: string
  /** Template data */
  data?: Record<string, any>
  /** Template configuration */
  config?: Record<string, any>
}

export interface ModuleAsset {
  /** Asset name */
  name: string
  /** Asset type */
  type: 'css' | 'js' | 'image' | 'font' | 'json' | 'other'
  /** Asset path */
  path: string
  /** Asset public path */
  publicPath?: string
  /** Asset processing */
  processing?: {
    minify?: boolean
    compress?: boolean
    transform?: string[]
  }
}

export interface ModuleHook {
  /** Hook name */
  name: string
  /** Hook type */
  type: 'before' | 'after' | 'around' | 'error'
  /** Hook event */
  event: string
  /** Hook handler */
  handler: string
  /** Hook priority */
  priority: number
}

export interface ModuleLifecycle {
  /** Install script */
  install?: string
  /** Uninstall script */
  uninstall?: string
  /** Enable script */
  enable?: string
  /** Disable script */
  disable?: string
  /** Upgrade script */
  upgrade?: string
  /** Configure script */
  configure?: string
  /** Build script */
  build?: string
  /** Test script */
  test?: string
}

export interface ModuleInstance {
  /** Module ID */
  id: string
  /** Module manifest */
  manifest: ModuleManifest
  /** Module configuration */
  config: Record<string, any>
  /** Module status */
  status: 'installed' | 'enabled' | 'disabled' | 'error'
  /** Module installation date */
  installedAt: string
  /** Module enabled date */
  enabledAt?: string
  /** Module disabled date */
  disabledAt?: string
  /** Module last updated */
  updatedAt: string
  /** Module dependencies */
  dependencies: string[]
  /** Module statistics */
  stats: {
    installCount: number
    enableCount: number
    errorCount: number
    lastUsed?: string
  }
}

export interface ModuleResult<T = any> {
  /** Success status */
  success: boolean
  /** Result data */
  data?: T
  /** Error message */
  error?: string
  /** Metadata */
  metadata?: {
    executionTime: number
    cacheHit: boolean
    moduleName: string
    moduleVersion: string
    operation: string
  }
}

export class ModuleService {
  private config: ModuleConfig
  private cache: Map<string, { module: ModuleInstance; timestamp: number; ttl: number }> = new Map()
  private modules: Map<string, ModuleInstance> = new Map()
  private registry: Map<string, ModuleManifest> = new Map()
  private hooks: Map<string, ModuleHook[]> = new Map()
  private hotReloadTimer?: NodeJS.Timeout

  constructor(config: ModuleConfig) {
    this.config = {
      registryPaths: ['./modules', './node_modules'],
      enableCaching: true,
      cacheSizeLimit: 100,
      cacheTTL: 300000, // 5 minutes
      enableValidation: true,
      enableDependencies: true,
      enableVersioning: true,
      enableHotReload: false,
      enableIsolation: true,
      enableSandboxing: true,
      enableAnalytics: true,
      defaultAPIVersion: 'v1',
      logger: console,
      ...config
    }

    this.initializeModuleRegistry()
    this.initializeHotReload()
  }

  /**
   * Initialize module registry
   */
  private async initializeModuleRegistry(): Promise<void> {
    try {
      for (const registryPath of this.config.registryPaths) {
        await this.scanRegistryPath(registryPath)
      }

      this.config.logger?.info('Module registry initialized', {
        registryPaths: this.config.registryPaths,
        moduleCount: this.registry.size
      })
    } catch (error) {
      this.config.logger?.error('Failed to initialize module registry', error)
      throw error
    }
  }

  /**
   * Scan registry path for modules
   */
  private async scanRegistryPath(registryPath: string): Promise<void> {
    try {
      if (!(await fs.access(registryPath).catch(() => false))) {
        return
      }

      const entries = await fs.readdir(registryPath, { withFileTypes: true })

      for (const entry of entries) {
        if (entry.isDirectory()) {
          const modulePath = path.join(registryPath, entry.name)
          await this.loadModuleManifest(modulePath, entry.name)
        }
      }
    } catch (error) {
      this.config.logger?.warn(`Failed to scan registry path: ${registryPath}`, error)
    }
  }

  /**
   * Load module manifest
   */
  private async loadModuleManifest(modulePath: string, moduleName: string): Promise<void> {
    try {
      const manifestPath = path.join(modulePath, 'manifest.json')
      const manifestData = await fs.readFile(manifestPath, 'utf-8')
      const manifest: ModuleManifest = JSON.parse(manifestData)

      // Validate manifest
      if (this.config.enableValidation) {
        this.validateModuleManifest(manifest)
      }

      this.registry.set(moduleName, manifest)
      this.config.logger?.debug('Module manifest loaded', { moduleName, version: manifest.version })
    } catch (error) {
      this.config.logger?.warn(`Failed to load module manifest: ${moduleName}`, error)
    }
  }

  /**
   * Validate module manifest
   */
  private validateModuleManifest(manifest: ModuleManifest): void {
    const schema = z.object({
      name: z.string().min(1).max(50),
      version: z.string().regex(/^\d+\.\d+\.\d+$/),
      description: z.string().min(1).max(500),
      author: z.string().min(1),
      license: z.string().min(1),
      keywords: z.array(z.string()),
      categories: z.array(z.string()),
      dependencies: z.array(z.object({
        name: z.string(),
        version: z.string(),
        type: z.enum(['required', 'optional', 'peer', 'dev'])
      })),
      features: z.array(z.object({
        name: z.string(),
        description: z.string(),
        enabled: z.boolean()
      })),
      apiEndpoints: z.array(z.object({
        path: z.string(),
        methods: z.array(z.enum(['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'])),
        handler: z.string()
      })),
      templates: z.array(z.object({
        name: z.string(),
        type: z.enum(['page', 'component', 'layout', 'partial']),
        path: z.string(),
        engine: z.string()
      })),
      hooks: z.array(z.object({
        name: z.string(),
        type: z.enum(['before', 'after', 'around', 'error']),
        event: z.string(),
        handler: z.string(),
        priority: z.number()
      }))
    })

    schema.parse(manifest)
  }

  /**
   * Initialize hot reload
   */
  private initializeHotReload(): void {
    if (this.config.enableHotReload) {
      this.hotReloadTimer = setInterval(() => {
        this.hotReloadModules().catch(error => {
          this.config.logger?.error('Hot reload failed', error)
        })
      }, 5000) // Check every 5 seconds
    }
  }

  /**
   * Hot reload modules
   */
  private async hotReloadModules(): Promise<void> {
    try {
      // Reload registry
      this.registry.clear()
      await this.initializeModuleRegistry()

      // Reload active modules
      for (const [moduleId, module] of this.modules) {
        const manifest = this.registry.get(module.manifest.name)
        if (manifest && manifest.version !== module.manifest.version) {
          await this.upgradeModule(moduleId, manifest.version)
        }
      }
    } catch (error) {
      this.config.logger?.error('Hot reload failed', error)
    }
  }

  /**
   * Get module cache key
   */
  private getCacheKey(moduleId: string): string {
    return `module:${moduleId}`
  }

  /**
   * Add to cache
   */
  private addToCache(key: string, module: ModuleInstance): void {
    if (!this.config.enableCaching) return

    // Remove oldest entries if cache is full
    if (this.cache.size >= this.config.cacheSizeLimit) {
      const oldestKey = this.cache.keys().next().value
      this.cache.delete(oldestKey)
    }

    this.cache.set(key, {
      module,
      timestamp: Date.now(),
      ttl: this.config.cacheTTL
    })
  }

  /**
   * Get from cache
   */
  private getFromCache(key: string): ModuleInstance | null {
    if (!this.config.enableCaching) return null

    const cached = this.cache.get(key)
    if (!cached) return null

    if (Date.now() - cached.timestamp > cached.ttl) {
      this.cache.delete(key)
      return null
    }

    return cached.module
  }

  /**
   * Register hooks
   */
  private registerHooks(moduleId: string, hooks: ModuleHook[]): void {
    for (const hook of hooks) {
      const hookKey = `${hook.event}:${hook.type}`
      if (!this.hooks.has(hookKey)) {
        this.hooks.set(hookKey, [])
      }
      this.hooks.get(hookKey)!.push({ ...hook, handler: `${moduleId}:${hook.handler}` })
    }
  }

  /**
   * Unregister hooks
   */
  private unregisterHooks(moduleId: string, hooks: ModuleHook[]): void {
    for (const hook of hooks) {
      const hookKey = `${hook.event}:${hook.type}`
      const hookList = this.hooks.get(hookKey)
      if (hookList) {
        const index = hookList.findIndex(h => h.handler.startsWith(`${moduleId}:`))
        if (index !== -1) {
          hookList.splice(index, 1)
        }
      }
    }
  }

  /**
   * Execute lifecycle script
   */
  private async executeLifecycleScript(
    moduleId: string,
    script: string,
    action: string
  ): Promise<void> {
    try {
      // In a real implementation, this would execute the script in a sandboxed environment
      this.config.logger?.info(`Executing ${action} script`, { moduleId, script })
    } catch (error) {
      this.config.logger?.error(`Failed to execute ${action} script`, { moduleId, script, error })
      throw error
    }
  }

  /**
   * Check dependencies
   */
  private async checkDependencies(moduleId: string, dependencies: ModuleDependency[]): Promise<void> {
    if (!this.config.enableDependencies) return

    for (const dep of dependencies) {
      if (dep.type === 'required') {
        const depModule = this.modules.get(dep.name)
        if (!depModule) {
          throw new Error(`Required dependency '${dep.name}' not found for module '${moduleId}'`)
        }

        // Version check would go here
        if (!this.versionMatches(depModule.manifest.version, dep.version)) {
          throw new Error(`Dependency version mismatch for '${dep.name}' in module '${moduleId}'`)
        }
      }
    }
  }

  /**
   * Check if version matches range
   */
  private versionMatches(version: string, range: string): boolean {
    // Simplified version matching - in production, use semver or similar
    return version === range || version.startsWith(range.split('^')[0])
  }

  /**
   * Install module
   */
  public async installModule(
    moduleName: string,
    config: Record<string, any> = {}
  ): Promise<ModuleResult<ModuleInstance>> {
    const startTime = Date.now()

    try {
      // Check if module already installed
      if (this.modules.has(moduleName)) {
        throw new Error(`Module '${moduleName}' is already installed`)
      }

      // Get module manifest
      const manifest = this.registry.get(moduleName)
      if (!manifest) {
        throw new Error(`Module '${moduleName}' not found in registry`)
      }

      // Check dependencies
      await this.checkDependencies(moduleName, manifest.dependencies)

      // Execute install script
      if (manifest.lifecycle.install) {
        await this.executeLifecycleScript(moduleName, manifest.lifecycle.install, 'install')
      }

      // Create module instance
      const module: ModuleInstance = {
        id: moduleName,
        manifest,
        config,
        status: 'installed',
        installedAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        dependencies: manifest.dependencies.map(d => d.name),
        stats: {
          installCount: 1,
          enableCount: 0,
          errorCount: 0
        }
      }

      // Register module
      this.modules.set(moduleName, module)
      this.registerHooks(moduleName, manifest.hooks)

      // Add to cache
      this.addToCache(this.getCacheKey(moduleName), module)

      const executionTime = Date.now() - startTime

      this.config.logger?.info('Module installed', {
        moduleName,
        version: manifest.version,
        executionTime
      })

      return {
        success: true,
        data: module,
        metadata: {
          executionTime,
          cacheHit: false,
          moduleName,
          moduleVersion: manifest.version,
          operation: 'install'
        }
      }
    } catch (error) {
      const executionTime = Date.now() - startTime
      this.config.logger?.error('Module installation failed', { moduleName, error, executionTime })

      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      }
    }
  }

  /**
   * Uninstall module
   */
  public async uninstallModule(moduleName: string): Promise<ModuleResult<boolean>> {
    const startTime = Date.now()

    try {
      const module = this.modules.get(moduleName)
      if (!module) {
        throw new Error(`Module '${moduleName}' is not installed`)
      }

      // Check if other modules depend on this one
      for (const [id, mod] of this.modules) {
        if (id !== moduleName && mod.dependencies.includes(moduleName)) {
          throw new Error(`Cannot uninstall '${moduleName}' - module '${id}' depends on it`)
        }
      }

      // Execute uninstall script
      if (module.manifest.lifecycle.uninstall) {
        await this.executeLifecycleScript(moduleName, module.manifest.lifecycle.uninstall, 'uninstall')
      }

      // Disable module if enabled
      if (module.status === 'enabled') {
        await this.disableModule(moduleName)
      }

      // Unregister module
      this.modules.delete(moduleName)
      this.cache.delete(this.getCacheKey(moduleName))
      this.unregisterHooks(moduleName, module.manifest.hooks)

      const executionTime = Date.now() - startTime

      this.config.logger?.info('Module uninstalled', {
        moduleName,
        executionTime
      })

      return {
        success: true,
        data: true,
        metadata: {
          executionTime,
          cacheHit: false,
          moduleName,
          moduleVersion: module.manifest.version,
          operation: 'uninstall'
        }
      }
    } catch (error) {
      const executionTime = Date.now() - startTime
      this.config.logger?.error('Module uninstallation failed', { moduleName, error, executionTime })

      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      }
    }
  }

  /**
   * Enable module
   */
  public async enableModule(moduleName: string): Promise<ModuleResult<ModuleInstance>> {
    const startTime = Date.now()

    try {
      const module = this.modules.get(moduleName)
      if (!module) {
        throw new Error(`Module '${moduleName}' is not installed`)
      }

      if (module.status === 'enabled') {
        return {
          success: true,
          data: module,
          metadata: {
            executionTime: Date.now() - startTime,
            cacheHit: true,
            moduleName,
            moduleVersion: module.manifest.version,
            operation: 'enable'
          }
        }
      }

      // Execute enable script
      if (module.manifest.lifecycle.enable) {
        await this.executeLifecycleScript(moduleName, module.manifest.lifecycle.enable, 'enable')
      }

      // Update module status
      module.status = 'enabled'
      module.enabledAt = new Date().toISOString()
      module.updatedAt = new Date().toISOString()
      module.stats.enableCount++

      // Update cache
      this.addToCache(this.getCacheKey(moduleName), module)

      const executionTime = Date.now() - startTime

      this.config.logger?.info('Module enabled', {
        moduleName,
        executionTime
      })

      return {
        success: true,
        data: module,
        metadata: {
          executionTime,
          cacheHit: false,
          moduleName,
          moduleVersion: module.manifest.version,
          operation: 'enable'
        }
      }
    } catch (error) {
      const executionTime = Date.now() - startTime
      this.config.logger?.error('Module enable failed', { moduleName, error, executionTime })

      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      }
    }
  }

  /**
   * Disable module
   */
  public async disableModule(moduleName: string): Promise<ModuleResult<ModuleInstance>> {
    const startTime = Date.now()

    try {
      const module = this.modules.get(moduleName)
      if (!module) {
        throw new Error(`Module '${moduleName}' is not installed`)
      }

      if (module.status === 'disabled') {
        return {
          success: true,
          data: module,
          metadata: {
            executionTime: Date.now() - startTime,
            cacheHit: true,
            moduleName,
            moduleVersion: module.manifest.version,
            operation: 'disable'
          }
        }
      }

      // Execute disable script
      if (module.manifest.lifecycle.disable) {
        await this.executeLifecycleScript(moduleName, module.manifest.lifecycle.disable, 'disable')
      }

      // Update module status
      module.status = 'disabled'
      module.disabledAt = new Date().toISOString()
      module.updatedAt = new Date().toISOString()

      // Update cache
      this.addToCache(this.getCacheKey(moduleName), module)

      const executionTime = Date.now() - startTime

      this.config.logger?.info('Module disabled', {
        moduleName,
        executionTime
      })

      return {
        success: true,
        data: module,
        metadata: {
          executionTime,
          cacheHit: false,
          moduleName,
          moduleVersion: module.manifest.version,
          operation: 'disable'
        }
      }
    } catch (error) {
      const executionTime = Date.now() - startTime
      this.config.logger?.error('Module disable failed', { moduleName, error, executionTime })

      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      }
    }
  }

  /**
   * Upgrade module
   */
  public async upgradeModule(moduleName: string, newVersion?: string): Promise<ModuleResult<ModuleInstance>> {
    const startTime = Date.now()

    try {
      const module = this.modules.get(moduleName)
      if (!module) {
        throw new Error(`Module '${moduleName}' is not installed`)
      }

      // Get new manifest
      const manifest = this.registry.get(moduleName)
      if (!manifest) {
        throw new Error(`Module '${moduleName}' not found in registry`)
      }

      if (manifest.version === module.manifest.version) {
        return {
          success: true,
          data: module,
          metadata: {
            executionTime: Date.now() - startTime,
            cacheHit: true,
            moduleName,
            moduleVersion: manifest.version,
            operation: 'upgrade'
          }
        }
      }

      // Check dependencies
      await this.checkDependencies(moduleName, manifest.dependencies)

      // Execute upgrade script
      if (module.manifest.lifecycle.upgrade) {
        await this.executeLifecycleScript(moduleName, module.manifest.lifecycle.upgrade, 'upgrade')
      }

      // Update module
      module.manifest = manifest
      module.updatedAt = new Date().toISOString()

      // Update cache
      this.addToCache(this.getCacheKey(moduleName), module)

      const executionTime = Date.now() - startTime

      this.config.logger?.info('Module upgraded', {
        moduleName,
        fromVersion: module.manifest.version,
        toVersion: manifest.version,
        executionTime
      })

      return {
        success: true,
        data: module,
        metadata: {
          executionTime,
          cacheHit: false,
          moduleName,
          moduleVersion: manifest.version,
          operation: 'upgrade'
        }
      }
    } catch (error) {
      const executionTime = Date.now() - startTime
      this.config.logger?.error('Module upgrade failed', { moduleName, error, executionTime })

      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      }
    }
  }

  /**
   * Get module
   */
  public async getModule(moduleName: string): Promise<ModuleResult<ModuleInstance>> {
    const startTime = Date.now()

    try {
      // Check cache first
      const cacheKey = this.getCacheKey(moduleName)
      const cached = this.getFromCache(cacheKey)
      if (cached) {
        return {
          success: true,
          data: cached,
          metadata: {
            executionTime: Date.now() - startTime,
            cacheHit: true,
            moduleName,
            moduleVersion: cached.manifest.version,
            operation: 'get'
          }
        }
      }

      const module = this.modules.get(moduleName)
      if (!module) {
        throw new Error(`Module '${moduleName}' is not installed`)
      }

      // Add to cache
      this.addToCache(cacheKey, module)

      const executionTime = Date.now() - startTime

      return {
        success: true,
        data: module,
        metadata: {
          executionTime,
          cacheHit: false,
          moduleName,
          moduleVersion: module.manifest.version,
          operation: 'get'
        }
      }
    } catch (error) {
      const executionTime = Date.now() - startTime
      this.config.logger?.error('Failed to get module', { moduleName, error, executionTime })

      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      }
    }
  }

  /**
   * List modules
   */
  public async listModules(filter?: {
    status?: 'installed' | 'enabled' | 'disabled' | 'error'
    category?: string
    keyword?: string
  }): Promise<ModuleResult<ModuleInstance[]>> {
    const startTime = Date.now()

    try {
      let modules = Array.from(this.modules.values())

      // Apply filters
      if (filter) {
        if (filter.status) {
          modules = modules.filter(m => m.status === filter.status)
        }
        if (filter.category) {
          modules = modules.filter(m => m.manifest.categories.includes(filter.category!))
        }
        if (filter.keyword) {
          const keyword = filter.keyword.toLowerCase()
          modules = modules.filter(m =>
            m.manifest.name.toLowerCase().includes(keyword) ||
            m.manifest.description.toLowerCase().includes(keyword) ||
            m.manifest.keywords.some(k => k.toLowerCase().includes(keyword))
          )
        }
      }

      const executionTime = Date.now() - startTime

      return {
        success: true,
        data: modules,
        metadata: {
          executionTime,
          cacheHit: false,
          moduleName: 'list',
          moduleVersion: '1.0.0',
          operation: 'list'
        }
      }
    } catch (error) {
      const executionTime = Date.now() - startTime
      this.config.logger?.error('Failed to list modules', { error, executionTime })

      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      }
    }
  }

  /**
   * Get module registry
   */
  public async getRegistry(filter?: {
    category?: string
    keyword?: string
  }): Promise<ModuleResult<ModuleManifest[]>> {
    const startTime = Date.now()

    try {
      let manifests = Array.from(this.registry.values())

      // Apply filters
      if (filter) {
        if (filter.category) {
          manifests = manifests.filter(m => m.categories.includes(filter.category!))
        }
        if (filter.keyword) {
          const keyword = filter.keyword.toLowerCase()
          manifests = manifests.filter(m =>
            m.name.toLowerCase().includes(keyword) ||
            m.description.toLowerCase().includes(keyword) ||
            m.keywords.some(k => k.toLowerCase().includes(keyword))
          )
        }
      }

      const executionTime = Date.now() - startTime

      return {
        success: true,
        data: manifests,
        metadata: {
          executionTime,
          cacheHit: false,
          moduleName: 'registry',
          moduleVersion: '1.0.0',
          operation: 'list'
        }
      }
    } catch (error) {
      const executionTime = Date.now() - startTime
      this.config.logger?.error('Failed to get registry', { error, executionTime })

      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      }
    }
  }

  /**
   * Get module hooks
   */
  public async getHooks(event?: string, type?: string): Promise<ModuleResult<ModuleHook[]>> {
    const startTime = Date.now()

    try {
      let hooks: ModuleHook[] = []

      if (event && type) {
        const hookKey = `${event}:${type}`
        hooks = this.hooks.get(hookKey) || []
      } else if (event) {
        for (const [hookKey, hookList] of this.hooks) {
          if (hookKey.startsWith(`${event}:`)) {
            hooks.push(...hookList)
          }
        }
      } else {
        for (const hookList of this.hooks.values()) {
          hooks.push(...hookList)
        }
      }

      // Sort by priority
      hooks.sort((a, b) => a.priority - b.priority)

      const executionTime = Date.now() - startTime

      return {
        success: true,
        data: hooks,
        metadata: {
          executionTime,
          cacheHit: false,
          moduleName: 'hooks',
          moduleVersion: '1.0.0',
          operation: 'list'
        }
      }
    } catch (error) {
      const executionTime = Date.now() - startTime
      this.config.logger?.error('Failed to get hooks', { error, executionTime })

      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      }
    }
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
    installedModules: number
    enabledModules: number
    disabledModules: number
    registrySize: number
    cacheSize: number
    hooksCount: number
  } {
    const installed = Array.from(this.modules.values())
    return {
      installedModules: installed.length,
      enabledModules: installed.filter(m => m.status === 'enabled').length,
      disabledModules: installed.filter(m => m.status === 'disabled').length,
      registrySize: this.registry.size,
      cacheSize: this.cache.size,
      hooksCount: Array.from(this.hooks.values()).reduce((sum, hooks) => sum + hooks.length, 0)
    }
  }

  /**
   * Destroy service instance
   */
  public destroy(): void {
    this.clearCache()
    this.modules.clear()
    this.registry.clear()
    this.hooks.clear()
    if (this.hotReloadTimer) {
      clearInterval(this.hotReloadTimer)
    }
  }
}

/**
 * Create module service instance
 */
export function createModuleService(config?: Partial<ModuleConfig>): ModuleService {
  return new ModuleService({
    registryPaths: ['./modules', './node_modules'],
    enableCaching: true,
    cacheSizeLimit: 100,
    cacheTTL: 300000,
    enableValidation: true,
    enableDependencies: true,
    enableVersioning: true,
    enableHotReload: false,
    enableIsolation: true,
    enableSandboxing: true,
    enableAnalytics: true,
    defaultAPIVersion: 'v1',
    logger: console,
    ...config
  })
}