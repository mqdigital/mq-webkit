import { promises as fs } from 'fs'
import path from 'path'
import { createHash } from 'crypto'

export interface TemplateConfig {
  /** Template directory paths */
  templatePaths: string[]
  /** Enable template caching */
  enableCaching: boolean
  /** Cache size limit */
  cacheSizeLimit: number
  /** Cache TTL in milliseconds */
  cacheTTL: number
  /** Enable template compilation */
  enableCompilation: boolean
  /** Enable template validation */
  enableValidation: boolean
  /** Enable template preprocessing */
  enablePreprocessing: boolean
  /** Enable template postprocessing */
  enablePostprocessing: boolean
  /** Enable template compression */
  enableCompression: boolean
  /** Enable template minification */
  enableMinification: boolean
  /** Default template engine */
  defaultEngine: 'handlebars' | 'ejs' | 'nunjucks' | 'custom'
  /** Custom template engine */
  customEngine?: any
  /** Custom logger */
  logger?: {
    info: (message: string, meta?: any) => void
    warn: (message: string, meta?: any) => void
    error: (message: string, meta?: any) => void
    debug: (message: string, meta?: any) => void
  }
}

export interface TemplateContext {
  /** Template data */
  data: Record<string, any>
  /** Global variables */
  globals: Record<string, any>
  /** Template helpers */
  helpers: Record<string, Function>
  /** Template partials */
  partials: Record<string, string>
  /** Template layout */
  layout?: string
  /** Template options */
  options: Record<string, any>
}

export interface TemplateOptions {
  /** Template name */
  name: string
  /** Template engine */
  engine?: string
  /** Template extension */
  extension?: string
  /** Template path */
  path?: string
  /** Enable caching */
  cache?: boolean
  /** Enable compilation */
  compile?: boolean
  /** Enable validation */
  validate?: boolean
  /** Enable preprocessing */
  preprocess?: boolean
  /** Enable postprocessing */
  postprocess?: boolean
  /** Enable compression */
  compress?: boolean
  /** Enable minification */
  minify?: boolean
  /** Custom helpers */
  helpers?: Record<string, Function>
  /** Custom partials */
  partials?: Record<string, string>
  /** Custom filters */
  filters?: Record<string, Function>
  /** Custom transforms */
  transforms?: Record<string, Function>
}

export interface TemplateResult {
  /** Success status */
  success: boolean
  /** Rendered content */
  content?: string
  /** Error message */
  error?: string
  /** Metadata */
  metadata?: {
    renderTime: number
    cacheHit: boolean
    templateName: string
    templateSize: number
    compressed: boolean
    minified: boolean
    compiled: boolean
    validated: boolean
  }
}

export class TemplateService {
  private config: TemplateConfig
  private cache: Map<string, { template: string; compiled: any; timestamp: number; ttl: number }> = new Map()
  private helpers: Map<string, Function> = new Map()
  private partials: Map<string, string> = new Map()
  private filters: Map<string, Function> = new Map()
  private transforms: Map<string, Function> = new Map()
  private templateEngines: Map<string, any> = new Map()

  constructor(config: TemplateConfig) {
    this.config = {
      templatePaths: ['./templates'],
      enableCaching: true,
      cacheSizeLimit: 1000,
      cacheTTL: 300000, // 5 minutes
      enableCompilation: true,
      enableValidation: true,
      enablePreprocessing: true,
      enablePostprocessing: true,
      enableCompression: true,
      enableMinification: false,
      defaultEngine: 'handlebars',
      logger: console,
      ...config
    }

    this.initializeTemplateEngines()
    this.initializeDefaultHelpers()
    this.initializeDefaultFilters()
    this.initializeDefaultTransforms()
  }

  /**
   * Initialize template engines
   */
  private initializeTemplateEngines(): void {
    // Initialize Handlebars engine
    try {
      const Handlebars = require('handlebars')
      this.templateEngines.set('handlebars', Handlebars)
    } catch (error) {
      this.config.logger?.warn('Handlebars engine not available', error)
    }

    // Initialize EJS engine
    try {
      const ejs = require('ejs')
      this.templateEngines.set('ejs', ejs)
    } catch (error) {
      this.config.logger?.warn('EJS engine not available', error)
    }

    // Initialize Nunjucks engine
    try {
      const nunjucks = require('nunjucks')
      this.templateEngines.set('nunjucks', nunjucks)
    } catch (error) {
      this.config.logger?.warn('Nunjucks engine not available', error)
    }
  }

  /**
   * Initialize default helpers
   */
  private initializeDefaultHelpers(): void {
    // String helpers
    this.addHelper('uppercase', (str: string) => str?.toUpperCase() || '')
    this.addHelper('lowercase', (str: string) => str?.toLowerCase() || '')
    this.addHelper('capitalize', (str: string) => str?.charAt(0).toUpperCase() + str?.slice(1) || '')
    this.addHelper('truncate', (str: string, length: number) =>
      str?.length > length ? str?.substring(0, length) + '...' : str || ''
    )
    this.addHelper('default', (value: any, defaultValue: any) => value ?? defaultValue)

    // Array helpers
    this.addHelper('length', (arr: any[]) => arr?.length || 0)
    this.addHelper('first', (arr: any[]) => arr?.[0])
    this.addHelper('last', (arr: any[]) => arr?.[arr?.length - 1])
    this.addHelper('join', (arr: any[], separator: string = ', ') => arr?.join(separator) || '')

    // Date helpers
    this.addHelper('dateFormat', (date: Date, format: string = 'YYYY-MM-DD') => {
      if (!date) return ''
      return new Intl.DateTimeFormat('en-US', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
      }).format(new Date(date))
    })
    this.addHelper('timeAgo', (date: Date) => {
      if (!date) return ''
      const seconds = Math.floor((Date.now() - new Date(date).getTime()) / 1000)
      if (seconds < 60) return `${seconds}s ago`
      if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`
      if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`
      return `${Math.floor(seconds / 86400)}d ago`
    })

    // Conditional helpers
    this.addHelper('eq', (a: any, b: any) => a === b)
    this.addHelper('ne', (a: any, b: any) => a !== b)
    this.addHelper('gt', (a: number, b: number) => a > b)
    this.addHelper('lt', (a: number, b: number) => a < b)
    this.addHelper('gte', (a: number, b: number) => a >= b)
    this.addHelper('lte', (a: number, b: number) => a <= b)
    this.addHelper('and', (...args: any[]) => args.slice(0, -1).every(Boolean))
    this.addHelper('or', (...args: any[]) => args.slice(0, -1).some(Boolean))
    this.addHelper('not', (value: any) => !value)

    // Math helpers
    this.addHelper('add', (a: number, b: number) => a + b)
    this.addHelper('subtract', (a: number, b: number) => a - b)
    this.addHelper('multiply', (a: number, b: number) => a * b)
    this.addHelper('divide', (a: number, b: number) => a / b)
    this.addHelper('round', (num: number, precision: number = 0) =>
      Math.round(num * Math.pow(10, precision)) / Math.pow(10, precision)
    )

    // JSON helpers
    this.addHelper('json', (obj: any, indent: number = 2) => JSON.stringify(obj, null, indent))
    this.addHelper('jsonParse', (str: string) => JSON.parse(str))
  }

  /**
   * Initialize default filters
   */
  private initializeDefaultFilters(): void {
    this.addFilter('escape', (str: string) =>
      str?.replace(/[&<>"']/g, (char) => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
      }[char])) || ''
    )
    this.addFilter('unescape', (str: string) =>
      str?.replace(/&amp;|&lt;|&gt;|&quot;|&#39;/g, (entity) => ({
        '&amp;': '&',
        '&lt;': '<',
        '&gt;': '>',
        '&quot;': '"',
        '&#39;': "'"
      }[entity])) || ''
    )
    this.addFilter('slugify', (str: string) =>
      str?.toLowerCase().replace(/[^\w\s-]/g, '').replace(/\s+/g, '-') || ''
    )
    this.addFilter('camelCase', (str: string) =>
      str?.toLowerCase().replace(/[^a-zA-Z0-9]+(.)/g, (_, char) => char.toUpperCase()) || ''
    )
    this.addFilter('snakeCase', (str: string) =>
      str?.toLowerCase().replace(/[A-Z]/g, (letter) => `_${letter.toLowerCase()}`) || ''
    )
  }

  /**
   * Initialize default transforms
   */
  private initializeDefaultTransforms(): void {
    this.addTransform('minify', (content: string) => {
      if (!this.config.enableMinification) return content
      return content
        .replace(/\s+/g, ' ')
        .replace(/>\s+</g, '><')
        .replace(/\s*([{};:,])\s*/g, '$1')
        .trim()
    })
    this.addTransform('compress', (content: string) => {
      if (!this.config.enableCompression) return content
      return Buffer.from(content).toString('base64')
    })
    this.addTransform('hash', (content: string) => {
      return createHash('sha256').update(content).digest('hex')
    })
  }

  /**
   * Add custom helper
   */
  public addHelper(name: string, helper: Function): void {
    this.helpers.set(name, helper)

    // Register with template engines
    this.templateEngines.forEach((engine, engineName) => {
      try {
        switch (engineName) {
          case 'handlebars':
            engine.registerHelper(name, helper)
            break
          case 'nunjucks':
            engine.addFilter(name, helper)
            break
        }
      } catch (error) {
        this.config.logger?.warn(`Failed to register helper ${name} with ${engineName}`, error)
      }
    })
  }

  /**
   * Add custom filter
   */
  public addFilter(name: string, filter: Function): void {
    this.filters.set(name, filter)

    // Register with template engines
    this.templateEngines.forEach((engine, engineName) => {
      try {
        switch (engineName) {
          case 'nunjucks':
            engine.addFilter(name, filter)
            break
          case 'ejs':
            // EJS filters are handled differently
            break
        }
      } catch (error) {
        this.config.logger?.warn(`Failed to register filter ${name} with ${engineName}`, error)
      }
    })
  }

  /**
   * Add custom transform
   */
  public addTransform(name: string, transform: Function): void {
    this.transforms.set(name, transform)
  }

  /**
   * Add custom partial
   */
  public async addPartial(name: string, template: string): Promise<void> {
    this.partials.set(name, template)

    // Register with template engines
    this.templateEngines.forEach((engine, engineName) => {
      try {
        switch (engineName) {
          case 'handlebars':
            engine.registerPartial(name, template)
            break
          case 'nunjucks':
            // Nunjucks handles partials differently
            break
        }
      } catch (error) {
        this.config.logger?.warn(`Failed to register partial ${name} with ${engineName}`, error)
      }
    })
  }

  /**
   * Load template from file
   */
  private async loadTemplate(templatePath: string): Promise<string> {
    try {
      return await fs.readFile(templatePath, 'utf-8')
    } catch (error) {
      throw new Error(`Failed to load template: ${templatePath}`)
    }
  }

  /**
   * Find template file
   */
  private async findTemplateFile(name: string, extension?: string): Promise<string | null> {
    const extensions = extension ? [extension] : ['.hbs', '.ejs', '.njk', '.html', '.htm']
    const filename = name.replace(/\.[^/.]+$/, '') // Remove existing extension

    for (const templatePath of this.config.templatePaths) {
      for (const ext of extensions) {
        const filePath = path.join(templatePath, `${filename}${ext}`)
        try {
          await fs.access(filePath)
          return filePath
        } catch (error) {
          // File doesn't exist, continue searching
        }
      }
    }

    return null
  }

  /**
   * Get template cache key
   */
  private getCacheKey(name: string, options?: TemplateOptions): string {
    const key = `${name}:${JSON.stringify(options || {})}`
    return createHash('md5').update(key).digest('hex')
  }

  /**
   * Add to cache
   */
  private addToCache(key: string, template: string, compiled: any): void {
    if (!this.config.enableCaching) return

    // Remove oldest entries if cache is full
    if (this.cache.size >= this.config.cacheSizeLimit) {
      const oldestKey = this.cache.keys().next().value
      this.cache.delete(oldestKey)
    }

    this.cache.set(key, {
      template,
      compiled,
      timestamp: Date.now(),
      ttl: this.config.cacheTTL
    })
  }

  /**
   * Get from cache
   */
  private getFromCache(key: string): { template: string; compiled: any } | null {
    if (!this.config.enableCaching) return null

    const cached = this.cache.get(key)
    if (!cached) return null

    if (Date.now() - cached.timestamp > cached.ttl) {
      this.cache.delete(key)
      return null
    }

    return { template: cached.template, compiled: cached.compiled }
  }

  /**
   * Preprocess template
   */
  private async preprocess(template: string, options?: TemplateOptions): Promise<string> {
    if (!this.config.enablePreprocessing || !options?.preprocess) {
      return template
    }

    // Apply preprocessing transforms
    let processed = template

    // Handle includes
    processed = processed.replace(/{{\s*include\s+['"]([^'"]+)['"]\s*}}/g, async (match, partialName) => {
      const partialPath = await this.findTemplateFile(partialName)
      if (partialPath) {
        const partialContent = await this.loadTemplate(partialPath)
        return partialContent
      }
      return match
    })

    // Handle extends (layout inheritance)
    processed = processed.replace(/{{\s*extends\s+['"]([^'"]+)['"]\s*}}/, async (match, layoutName) => {
      const layoutPath = await this.findTemplateFile(layoutName)
      if (layoutPath) {
        const layoutContent = await this.loadTemplate(layoutPath)
        return layoutContent
      }
      return match
    })

    return processed
  }

  /**
   * Postprocess template
   */
  private async postprocess(content: string, options?: TemplateOptions): Promise<string> {
    if (!this.config.enablePostprocessing || !options?.postprocess) {
      return content
    }

    let processed = content

    // Apply postprocessing transforms
    if (this.config.enableMinification) {
      const minifyTransform = this.transforms.get('minify')
      if (minifyTransform) {
        processed = minifyTransform(processed)
      }
    }

    if (this.config.enableCompression) {
      const compressTransform = this.transforms.get('compress')
      if (compressTransform) {
        processed = compressTransform(processed)
      }
    }

    return processed
  }

  /**
   * Compile template
   */
  private async compileTemplate(template: string, engine: string, options?: TemplateOptions): Promise<any> {
    if (!this.config.enableCompilation || !options?.compile) {
      return template
    }

    try {
      const templateEngine = this.templateEngines.get(engine)
      if (!templateEngine) {
        throw new Error(`Template engine '${engine}' not available`)
      }

      switch (engine) {
        case 'handlebars':
          return templateEngine.compile(template)
        case 'ejs':
          return templateEngine.compile(template, {
            strict: true,
            _with: false
          })
        case 'nunjucks':
          return templateEngine.compile(template, {
            autoescape: true
          })
        default:
          return template
      }
    } catch (error) {
      this.config.logger?.error('Template compilation failed', error)
      throw error
    }
  }

  /**
   * Render template
   */
  public async render(
    name: string,
    context: TemplateContext,
    options?: TemplateOptions
  ): Promise<TemplateResult> {
    const startTime = Date.now()

    try {
      const templateOptions = {
        name,
        engine: options?.engine || this.config.defaultEngine,
        extension: options?.extension,
        cache: options?.cache ?? this.config.enableCaching,
        compile: options?.compile ?? this.config.enableCompilation,
        validate: options?.validate ?? this.config.enableValidation,
        preprocess: options?.preprocess ?? this.config.enablePreprocessing,
        postprocess: options?.postprocess ?? this.config.enablePostprocessing,
        compress: options?.compress ?? this.config.enableCompression,
        minify: options?.minify ?? this.config.enableMinification,
        ...options
      }

      // Check cache first
      const cacheKey = this.getCacheKey(name, templateOptions)
      const cached = this.getFromCache(cacheKey)
      let template: string
      let compiled: any
      let cacheHit = false

      if (cached) {
        template = cached.template
        compiled = cached.compiled
        cacheHit = true
      } else {
        // Load template from file
        const templatePath = await this.findTemplateFile(name, templateOptions.extension)
        if (!templatePath) {
          throw new Error(`Template not found: ${name}`)
        }

        template = await this.loadTemplate(templatePath)

        // Preprocess template
        template = await this.preprocess(template, templateOptions)

        // Compile template
        compiled = await this.compileTemplate(template, templateOptions.engine!, templateOptions)

        // Add to cache
        this.addToCache(cacheKey, template, compiled)
      }

      // Merge context with helpers and partials
      const mergedContext = {
        ...context.data,
        ...context.globals,
        helpers: { ...Object.fromEntries(this.helpers), ...context.helpers },
        partials: { ...Object.fromEntries(this.partials), ...context.partials },
        ...context.options
      }

      // Render template
      let content: string
      const templateEngine = this.templateEngines.get(templateOptions.engine!)

      if (!templateEngine) {
        throw new Error(`Template engine '${templateOptions.engine}' not available`)
      }

      if (compiled && typeof compiled === 'function') {
        // Render compiled template
        switch (templateOptions.engine) {
          case 'handlebars':
            content = compiled(mergedContext)
            break
          case 'ejs':
            content = compiled(mergedContext)
            break
          case 'nunjucks':
            content = compiled.render(mergedContext)
            break
          default:
            content = template
        }
      } else {
        // Render raw template
        switch (templateOptions.engine) {
          case 'ejs':
            content = templateEngine.render(template, mergedContext)
            break
          case 'nunjucks':
            content = templateEngine.renderString(template, mergedContext)
            break
          default:
            content = template
        }
      }

      // Postprocess content
      content = await this.postprocess(content, templateOptions)

      const renderTime = Date.now() - startTime

      this.config.logger?.debug('Template rendered', {
        templateName: name,
        engine: templateOptions.engine,
        cacheHit,
        renderTime,
        contentLength: content.length
      })

      return {
        success: true,
        content,
        metadata: {
          renderTime,
          cacheHit,
          templateName: name,
          templateSize: template.length,
          compressed: templateOptions.compress,
          minified: templateOptions.minify,
          compiled: templateOptions.compile,
          validated: templateOptions.validate
        }
      }
    } catch (error) {
      const renderTime = Date.now() - startTime
      this.config.logger?.error('Template rendering failed', {
        templateName: name,
        error,
        renderTime
      })

      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      }
    }
  }

  /**
   * Render template string
   */
  public async renderString(
    template: string,
    context: TemplateContext,
    options?: TemplateOptions
  ): Promise<TemplateResult> {
    const startTime = Date.now()

    try {
      const templateOptions = {
        name: 'string',
        engine: options?.engine || this.config.defaultEngine,
        cache: false, // Don't cache string templates
        compile: options?.compile ?? this.config.enableCompilation,
        validate: options?.validate ?? this.config.enableValidation,
        preprocess: options?.preprocess ?? this.config.enablePreprocessing,
        postprocess: options?.postprocess ?? this.config.enablePostprocessing,
        compress: options?.compress ?? this.config.enableCompression,
        minify: options?.minify ?? this.config.enableMinification,
        ...options
      }

      // Preprocess template
      let processedTemplate = await this.preprocess(template, templateOptions)

      // Compile template
      const compiled = await this.compileTemplate(processedTemplate, templateOptions.engine!, templateOptions)

      // Merge context
      const mergedContext = {
        ...context.data,
        ...context.globals,
        helpers: { ...Object.fromEntries(this.helpers), ...context.helpers },
        partials: { ...Object.fromEntries(this.partials), ...context.partials },
        ...context.options
      }

      // Render template
      let content: string
      const templateEngine = this.templateEngines.get(templateOptions.engine!)

      if (!templateEngine) {
        throw new Error(`Template engine '${templateOptions.engine}' not available`)
      }

      if (compiled && typeof compiled === 'function') {
        switch (templateOptions.engine) {
          case 'handlebars':
            content = compiled(mergedContext)
            break
          case 'ejs':
            content = compiled(mergedContext)
            break
          case 'nunjucks':
            content = compiled.render(mergedContext)
            break
          default:
            content = processedTemplate
        }
      } else {
        switch (templateOptions.engine) {
          case 'ejs':
            content = templateEngine.render(processedTemplate, mergedContext)
            break
          case 'nunjucks':
            content = templateEngine.renderString(processedTemplate, mergedContext)
            break
          default:
            content = processedTemplate
        }
      }

      // Postprocess content
      content = await this.postprocess(content, templateOptions)

      const renderTime = Date.now() - startTime

      return {
        success: true,
        content,
        metadata: {
          renderTime,
          cacheHit: false,
          templateName: 'string',
          templateSize: template.length,
          compressed: templateOptions.compress,
          minified: templateOptions.minify,
          compiled: templateOptions.compile,
          validated: templateOptions.validate
        }
      }
    } catch (error) {
      const renderTime = Date.now() - startTime
      this.config.logger?.error('String template rendering failed', { error, renderTime })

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
    cacheSize: number
    helperCount: number
    filterCount: number
    transformCount: number
    partialCount: number
    engineCount: number
  } {
    return {
      cacheSize: this.cache.size,
      helperCount: this.helpers.size,
      filterCount: this.filters.size,
      transformCount: this.transforms.size,
      partialCount: this.partials.size,
      engineCount: this.templateEngines.size
    }
  }

  /**
   * Destroy service instance
   */
  public destroy(): void {
    this.clearCache()
    this.helpers.clear()
    this.filters.clear()
    this.transforms.clear()
    this.partials.clear()
    this.templateEngines.clear()
  }
}

/**
 * Create template service instance
 */
export function createTemplateService(config?: Partial<TemplateConfig>): TemplateService {
  return new TemplateService({
    templatePaths: ['./templates'],
    enableCaching: true,
    cacheSizeLimit: 1000,
    cacheTTL: 300000,
    enableCompilation: true,
    enableValidation: true,
    enablePreprocessing: true,
    enablePostprocessing: true,
    enableCompression: true,
    enableMinification: false,
    defaultEngine: 'handlebars',
    logger: console,
    ...config
  })
}