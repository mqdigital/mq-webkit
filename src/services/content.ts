import { promises as fs } from 'fs'
import path from 'path'
import { z } from 'zod'

export interface ContentServiceConfig {
  /** Content storage paths */
  storagePaths: string[]
  /** Enable content caching */
  enableCaching: boolean
  /** Cache size limit */
  cacheSizeLimit: number
  /** Cache TTL in milliseconds */
  cacheTTL: number
  /** Enable content validation */
  enableValidation: true
  /** Enable content versioning */
  enableVersioning: true
  /** Enable content workflows */
  enableWorkflows: true
  /** Enable content indexing */
  enableIndexing: true
  /** Enable content search */
  enableSearch: true
  /** Enable content relationships */
  enableRelationships: true
  /** Enable content taxonomies */
  enableTaxonomies: true
  /** Enable content localization */
  enableLocalization: true
  /** Enable content analytics */
  enableAnalytics: true
  /** Enable content backups */
  enableBackups: true
  /** Default content types */
  defaultTypes: ContentType[]
  /** Default workflow states */
  defaultWorkflowStates: WorkflowState[]
  /** Custom logger */
  logger?: {
    info: (message: string, meta?: any) => void
    warn: (message: string, meta?: any) => void
    error: (message: string, meta?: any) => void
    debug: (message: string, meta?: any) => void
  }
}

export interface ContentType {
  /** Content type name */
  name: string
  /** Content type description */
  description: string
  /** Content type schema */
  schema: z.ZodSchema<any>
  /** Content type fields */
  fields: ContentField[]
  /** Content type relationships */
  relationships: ContentRelationship[]
  /** Content type taxonomies */
  taxonomies: string[]
  /** Content type workflows */
  workflows: string[]
  /** Content type permissions */
  permissions: ContentPermission[]
  /** Content type settings */
  settings: Record<string, any>
}

export interface ContentField {
  /** Field name */
  name: string
  /** Field type */
  type: 'text' | 'textarea' | 'rich-text' | 'number' | 'date' | 'boolean' | 'select' | 'multiselect' | 'file' | 'image' | 'relationship' | 'json'
  /** Field label */
  label: string
  /** Field description */
  description?: string
  /** Field required */
  required: boolean
  /** Field default value */
  defaultValue?: any
  /** Field validation */
  validation?: any
  /** Field options (for select/multiselect) */
  options?: { value: any; label: string }[]
  /** Field settings */
  settings?: Record<string, any>
}

export interface ContentRelationship {
  /** Relationship name */
  name: string
  /** Relationship type */
  type: 'one-to-one' | 'one-to-many' | 'many-to-many'
  /** Target content type */
  target: string
  /** Relationship field */
  field: string
  /** Relationship inverse */
  inverse?: string
  /** Relationship settings */
  settings?: Record<string, any>
}

export interface ContentPermission {
  /** Permission name */
  name: string
  /** Permission description */
  description: string
  /** Permission roles */
  roles: string[]
  /** Permission actions */
  actions: ('create' | 'read' | 'update' | 'delete' | 'publish' | 'unpublish')[]
}

export interface ContentTaxonomy {
  /** Taxonomy name */
  name: string
  /** Taxonomy type */
  type: 'category' | 'tag' | 'custom'
  /** Taxonomy hierarchical */
  hierarchical: boolean
  /** Taxonomy terms */
  terms: TaxonomyTerm[]
  /** Taxonomy settings */
  settings?: Record<string, any>
}

export interface TaxonomyTerm {
  /** Term ID */
  id: string
  /** Term name */
  name: string
  /** Term slug */
  slug: string
  /** Term description */
  description?: string
  /** Term parent */
  parent?: string
  /** Term children */
  children?: TaxonomyTerm[]
  /** Term metadata */
  metadata?: Record<string, any>
}

export interface WorkflowState {
  /** State name */
  name: string
  /** State description */
  description: string
  /** State type */
  type: 'draft' | 'review' | 'published' | 'archived' | 'custom'
  /** State permissions */
  permissions: string[]
  /** State transitions */
  transitions: WorkflowTransition[]
  /** State settings */
  settings?: Record<string, any>
}

export interface WorkflowTransition {
  /** Transition name */
  name: string
  /** Transition description */
  description: string
  /** Target state */
  target: string
  /** Transition conditions */
  conditions?: (content: Content) => boolean
  /** Transition actions */
  actions?: (content: Content) => Promise<void>
  /** Transition permissions */
  permissions?: string[]
}

export interface Content {
  /** Content ID */
  id: string
  /** Content type */
  type: string
  /** Content data */
  data: Record<string, any>
  /** Content metadata */
  metadata: ContentMetadata
  /** Content relationships */
  relationships: Record<string, string[]>
  /** Content taxonomies */
  taxonomies: Record<string, string[]>
  /** Content workflow state */
  workflowState: string
  /** Content version */
  version: number
  /** Content status */
  status: 'draft' | 'published' | 'archived' | 'deleted'
  /** Content locale */
  locale: string
  /** Content translations */
  translations: Record<string, string>
  /** Content SEO */
  seo: ContentSEO
  /** Content analytics */
  analytics?: ContentAnalytics
}

export interface ContentMetadata {
  /** Created at */
  createdAt: string
  /** Updated at */
  updatedAt: string
  /** Created by */
  createdBy?: string
  /** Updated by */
  updatedBy?: string
  /** Published at */
  publishedAt?: string
  /** Published by */
  publishedBy?: string
  /** Content URL */
  url?: string
  /** Content slug */
  slug?: string
  /** Content title */
  title?: string
  /** Content description */
  description?: string
  /** Content image */
  image?: string
  /** Content template */
  template?: string
  /** Content layout */
  layout?: string
  /** Content settings */
  settings?: Record<string, any>
}

export interface ContentSEO {
  /** SEO title */
  title?: string
  /** SEO description */
  description?: string
  /** SEO keywords */
  keywords?: string[]
  /** SEO canonical URL */
  canonicalUrl?: string
  /** Open Graph data */
  og?: {
    title?: string
    description?: string
    image?: string
    type?: string
    url?: string
  }
  /** Twitter card data */
  twitter?: {
    card?: string
    title?: string
    description?: string
    image?: string
  }
  /** Meta robots */
  robots?: string
  /** Structured data */
  structuredData?: any
}

export interface ContentAnalytics {
  /** View count */
  views: number
  /** Unique visitors */
  uniqueVisitors: number
  **Engagement metrics**
  engagement: {
    timeOnPage: number
    bounceRate: number
    scrollDepth: number
  }
  **Social metrics**
  social: {
    shares: number
    likes: number
    comments: number
  }
  **Conversion metrics**
  conversion: {
    rate: number
    goals: number
  }
  **SEO metrics**
  seo: {
    impressions: number
    clicks: number
    position: number
  }
}

export interface ContentQuery {
  /** Content type filter */
  type?: string
  **Status filter**
  status?: 'draft' | 'published' | 'archived' | 'deleted'
  **Workflow state filter**
  workflowState?: string
  **Locale filter**
  locale?: string
  **Author filter**
  author?: string
  **Date range filter**
  dateRange?: {
    start?: string
    end?: string
  }
  **Search query**
  search?: string
  **Search fields**
  searchFields?: string[]
  **Taxonomy filter**
  taxonomies?: Record<string, string[]>
  **Relationship filter**
  relationships?: Record<string, string[]>
  **Data filter**
  filter?: Record<string, any>
  **Sort criteria**
  sort?: Record<string, 1 | -1>
  **Pagination**
  skip?: number
  limit?: number
  **Projection (fields to include/exclude)**
  projection?: Record<string, 0 | 1>
}

export interface ContentResult<T = any> {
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
    total: number
    skip: number
    limit: number
    hasMore: boolean
    contentCount: number
  }
}

export class ContentService {
  private config: ContentServiceConfig
  private cache: Map<string, { content: Content; timestamp: number; ttl: number }> = new Map()
  private contentTypes: Map<string, ContentType> = new Map()
  private taxonomies: Map<string, ContentTaxonomy> = new Map()
  private workflows: Map<string, WorkflowState[]> = new Map()
  private index: Map<string, string[]> = new Map()
  private storage: Map<string, Content> = new Map()

  constructor(config: ContentServiceConfig) {
    this.config = {
      storagePaths: ['./content'],
      enableCaching: true,
      cacheSizeLimit: 1000,
      cacheTTL: 300000, // 5 minutes
      enableValidation: true,
      enableVersioning: true,
      enableWorkflows: true,
      enableIndexing: true,
      enableSearch: true,
      enableRelationships: true,
      enableTaxonomies: true,
      enableLocalization: true,
      enableAnalytics: true,
      enableBackups: true,
      defaultTypes: [],
      defaultWorkflowStates: [
        {
          name: 'draft',
          description: 'Draft content',
          type: 'draft',
          permissions: ['author', 'editor'],
          transitions: [
            {
              name: 'submit',
              description: 'Submit for review',
              target: 'review',
              permissions: ['author', 'editor']
            },
            {
              name: 'publish',
              description: 'Publish content',
              target: 'published',
              permissions: ['editor', 'admin']
            }
          ]
        },
        {
          name: 'review',
          description: 'Content under review',
          type: 'review',
          permissions: ['editor', 'admin'],
          transitions: [
            {
              name: 'approve',
              description: 'Approve content',
              target: 'published',
              permissions: ['editor', 'admin']
            },
            {
              name: 'reject',
              description: 'Reject content',
              target: 'draft',
              permissions: ['editor', 'admin']
            }
          ]
        },
        {
          name: 'published',
          description: 'Published content',
          type: 'published',
          permissions: ['public'],
          transitions: [
            {
              name: 'unpublish',
              description: 'Unpublish content',
              target: 'draft',
              permissions: ['editor', 'admin']
            },
            {
              name: 'archive',
              description: 'Archive content',
              target: 'archived',
              permissions: ['editor', 'admin']
            }
          ]
        },
        {
          name: 'archived',
          description: 'Archived content',
          type: 'archived',
          permissions: ['editor', 'admin'],
          transitions: [
            {
              name: 'restore',
              description: 'Restore content',
              target: 'draft',
              permissions: ['editor', 'admin']
            }
          ]
        }
      ],
      logger: console,
      ...config
    }

    this.initializeContentTypes()
    this.initializeTaxonomies()
    this.initializeWorkflows()
    this.loadExistingContent()
  }

  /**
   * Initialize default content types
   */
  private initializeContentTypes(): void {
    // Add default content types
    this.addContentType({
      name: 'page',
      description: 'Static page content',
      schema: z.object({
        title: z.string().min(1),
        content: z.string(),
        excerpt: z.string().optional(),
        featuredImage: z.string().optional()
      }),
      fields: [
        {
          name: 'title',
          type: 'text',
          label: 'Title',
          required: true
        },
        {
          name: 'content',
          type: 'rich-text',
          label: 'Content',
          required: true
        },
        {
          name: 'excerpt',
          type: 'textarea',
          label: 'Excerpt',
          required: false
        },
        {
          name: 'featuredImage',
          type: 'image',
          label: 'Featured Image',
          required: false
        }
      ],
      relationships: [],
      taxonomies: ['category'],
      workflows: ['default'],
      permissions: [
        {
          name: 'manage-pages',
          description: 'Manage pages',
          roles: ['admin', 'editor'],
          actions: ['create', 'read', 'update', 'delete', 'publish', 'unpublish']
        }
      ],
      settings: {
        showInMenu: true,
        hierarchical: true
      }
    })

    this.addContentType({
      name: 'post',
      description: 'Blog post content',
      schema: z.object({
        title: z.string().min(1),
        content: z.string(),
        excerpt: z.string().optional(),
        featuredImage: z.string().optional(),
        publishedAt: z.date().optional()
      }),
      fields: [
        {
          name: 'title',
          type: 'text',
          label: 'Title',
          required: true
        },
        {
          name: 'content',
          type: 'rich-text',
          label: 'Content',
          required: true
        },
        {
          name: 'excerpt',
          type: 'textarea',
          label: 'Excerpt',
          required: false
        },
        {
          name: 'featuredImage',
          type: 'image',
          label: 'Featured Image',
          required: false
        },
        {
          name: 'publishedAt',
          type: 'date',
          label: 'Published Date',
          required: false
        }
      ],
      relationships: [],
      taxonomies: ['category', 'tag'],
      workflows: ['default'],
      permissions: [
        {
          name: 'manage-posts',
          description: 'Manage posts',
          roles: ['admin', 'editor', 'author'],
          actions: ['create', 'read', 'update', 'delete', 'publish', 'unpublish']
        }
      ],
      settings: {
        showInMenu: true,
        commentsEnabled: true,
        shareButtons: true
      }
    })
  }

  /**
   * Initialize taxonomies
   */
  private initializeTaxonomies(): void {
    this.addTaxonomy({
      name: 'category',
      type: 'category',
      hierarchical: true,
      terms: [
        {
          id: 'uncategorized',
          name: 'Uncategorized',
          slug: 'uncategorized',
          description: 'Default category'
        }
      ]
    })

    this.addTaxonomy({
      name: 'tag',
      type: 'tag',
      hierarchical: false,
      terms: []
    })
  }

  /**
   * Initialize workflows
   */
  private initializeWorkflows(): void {
    this.workflows.set('default', this.config.defaultWorkflowStates)
  }

  /**
   * Load existing content
   */
  private async loadExistingContent(): Promise<void> {
    try {
      for (const storagePath of this.config.storagePaths) {
        await this.scanStoragePath(storagePath)
      }
    } catch (error) {
      this.config.logger?.error('Failed to load existing content', error)
    }
  }

  /**
   * Scan storage path for content
   */
  private async scanStoragePath(storagePath: string): Promise<void> {
    try {
      if (!(await fs.access(storagePath).catch(() => false))) {
        return
      }

      const entries = await fs.readdir(storagePath, { withFileTypes: true })

      for (const entry of entries) {
        if (entry.isDirectory()) {
          const contentPath = path.join(storagePath, entry.name)
          await this.loadContentFromPath(contentPath, entry.name)
        }
      }
    } catch (error) {
      this.config.logger?.warn(`Failed to scan storage path: ${storagePath}`, error)
    }
  }

  /**
   * Load content from path
   */
  private async loadContentFromPath(contentPath: string, contentId: string): Promise<void> {
    try {
      const metadataPath = path.join(contentPath, 'metadata.json')
      const dataPath = path.join(contentPath, 'data.json')

      const [metadataData, dataContent] = await Promise.all([
        fs.readFile(metadataPath, 'utf-8'),
        fs.readFile(dataPath, 'utf-8')
      ])

      const content: Content = {
        id: contentId,
        type: 'unknown',
        data: JSON.parse(dataContent),
        metadata: JSON.parse(metadataData),
        relationships: {},
        taxonomies: {},
        workflowState: 'draft',
        version: 1,
        status: 'draft',
        locale: 'en',
        translations: {},
        seo: {}
      }

      this.storage.set(contentId, content)
      this.updateIndex(content)
    } catch (error) {
      this.config.logger?.warn(`Failed to load content: ${contentId}`, error)
    }
  }

  /**
   * Get content cache key
   */
  private getCacheKey(contentId: string): string {
    return `content:${contentId}`
  }

  /**
   * Add to cache
   */
  private addToCache(key: string, content: Content): void {
    if (!this.config.enableCaching) return

    // Remove oldest entries if cache is full
    if (this.cache.size >= this.config.cacheSizeLimit) {
      const oldestKey = this.cache.keys().next().value
      this.cache.delete(oldestKey)
    }

    this.cache.set(key, {
      content,
      timestamp: Date.now(),
      ttl: this.config.cacheTTL
    })
  }

  /**
   * Get from cache
   */
  private getFromCache(key: string): Content | null {
    if (!this.config.enableCaching) return null

    const cached = this.cache.get(key)
    if (!cached) return null

    if (Date.now() - cached.timestamp > cached.ttl) {
      this.cache.delete(key)
      return null
    }

    return cached.content
  }

  /**
   * Update search index
   */
  private updateIndex(content: Content): void {
    if (!this.config.enableIndexing) return

    const indexableText = [
      content.metadata.title,
      content.metadata.description,
      JSON.stringify(content.data)
    ].join(' ').toLowerCase()

    // Simple word-based indexing
    const words = indexableText.split(/\s+/).filter(word => word.length > 2)

    for (const word of words) {
      if (!this.index.has(word)) {
        this.index.set(word, [])
      }
      const documents = this.index.get(word)!
      if (!documents.includes(content.id)) {
        documents.push(content.id)
      }
    }
  }

  /**
   * Remove from index
   */
  private removeFromIndex(contentId: string): void {
    if (!this.config.enableIndexing) return

    for (const [word, documents] of this.index.entries()) {
      const index = documents.indexOf(contentId)
      if (index !== -1) {
        documents.splice(index, 1)
      }
      if (documents.length === 0) {
        this.index.delete(word)
      }
    }
  }

  /**
   * Validate content
   */
  private validateContent(content: Content): void {
    if (!this.config.enableValidation) return

    const contentType = this.contentTypes.get(content.type)
    if (!contentType) {
      throw new Error(`Content type '${content.type}' not found`)
    }

    try {
      contentType.schema.parse(content.data)
    } catch (error) {
      if (error instanceof z.ZodError) {
        throw new Error(`Content validation failed: ${error.errors.map(e => e.message).join(', ')}`)
      }
      throw error
    }
  }

  /**
   * Generate slug
   */
  private generateSlug(title: string): string {
    return title
      .toLowerCase()
      .replace(/[^\w\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .trim()
  }

  /**
   * Add content type
   */
  public addContentType(contentType: ContentType): void {
    this.contentTypes.set(contentType.name, contentType)
    this.config.logger?.info('Content type added', { name: contentType.name })
  }

  /**
   * Add taxonomy
   */
  public addTaxonomy(taxonomy: ContentTaxonomy): void {
    this.taxonomies.set(taxonomy.name, taxonomy)
    this.config.logger?.info('Taxonomy added', { name: taxonomy.name })
  }

  /**
   * Create content
   */
  public async createContent(
    type: string,
    data: Record<string, any>,
    options?: {
      metadata?: Partial<ContentMetadata>
      taxonomies?: Record<string, string[]>
      relationships?: Record<string, string[]>
      locale?: string
      template?: string
      layout?: string
    }
  ): Promise<ContentResult<Content>> {
    const startTime = Date.now()

    try {
      // Validate content type
      const contentType = this.contentTypes.get(type)
      if (!contentType) {
        throw new Error(`Content type '${type}' not found`)
      }

      // Generate content ID and metadata
      const contentId = `content_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
      const slug = this.generateSlug(data.title || 'untitled')
      const now = new Date().toISOString()

      const content: Content = {
        id: contentId,
        type,
        data,
        metadata: {
          createdAt: now,
          updatedAt: now,
          title: data.title,
          slug,
          template: options?.template,
          layout: options?.layout,
          ...options?.metadata
        },
        relationships: options?.relationships || {},
        taxonomies: options?.taxonomies || {},
        workflowState: 'draft',
        version: 1,
        status: 'draft',
        locale: options?.locale || 'en',
        translations: {},
        seo: {}
      }

      // Validate content
      this.validateContent(content)

      // Store content
      this.storage.set(contentId, content)
      this.addToCache(this.getCacheKey(contentId), content)
      this.updateIndex(content)

      // Save to filesystem
      await this.saveContentToFile(content)

      const executionTime = Date.now() - startTime

      this.config.logger?.info('Content created', {
        contentId,
        type,
        slug,
        executionTime
      })

      return {
        success: true,
        data: content,
        metadata: {
          executionTime,
          cacheHit: false,
          total: 1,
          skip: 0,
          limit: 1,
          hasMore: false,
          contentCount: 1
        }
      }
    } catch (error) {
      const executionTime = Date.now() - startTime
      this.config.logger?.error('Content creation failed', { type, error, executionTime })

      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      }
    }
  }

  /**
   * Save content to file
   */
  private async saveContentToFile(content: Content): Promise<void> {
    const storagePath = this.config.storagePaths[0] || './content'
    const contentPath = path.join(storagePath, content.id)

    await fs.mkdir(contentPath, { recursive: true })

    await Promise.all([
      fs.writeFile(
        path.join(contentPath, 'metadata.json'),
        JSON.stringify(content.metadata, null, 2)
      ),
      fs.writeFile(
        path.join(contentPath, 'data.json'),
        JSON.stringify(content.data, null, 2)
      ),
      fs.writeFile(
        path.join(contentPath, 'content.json'),
        JSON.stringify(content, null, 2)
      )
    ])
  }

  /**
   * Get content
   */
  public async getContent(contentId: string): Promise<ContentResult<Content>> {
    const startTime = Date.now()

    try {
      // Check cache first
      const cacheKey = this.getCacheKey(contentId)
      const cached = this.getFromCache(cacheKey)
      if (cached) {
        return {
          success: true,
          data: cached,
          metadata: {
            executionTime: Date.now() - startTime,
            cacheHit: true,
            total: 1,
            skip: 0,
            limit: 1,
            hasMore: false,
            contentCount: 1
          }
        }
      }

      const content = this.storage.get(contentId)
      if (!content) {
        throw new Error(`Content '${contentId}' not found`)
      }

      // Add to cache
      this.addToCache(cacheKey, content)

      const executionTime = Date.now() - startTime

      return {
        success: true,
        data: content,
        metadata: {
          executionTime,
          cacheHit: false,
          total: 1,
          skip: 0,
          limit: 1,
          hasMore: false,
          contentCount: 1
        }
      }
    } catch (error) {
      const executionTime = Date.now() - startTime
      this.config.logger?.error('Failed to get content', { contentId, error, executionTime })

      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      }
    }
  }

  /**
   * Update content
   */
  public async updateContent(
    contentId: string,
    data: Partial<Record<string, any>>,
    options?: {
      metadata?: Partial<ContentMetadata>
      taxonomies?: Record<string, string[]>
      relationships?: Record<string, string[]>
    }
  ): Promise<ContentResult<Content>> {
    const startTime = Date.now()

    try {
      const content = this.storage.get(contentId)
      if (!content) {
        throw new Error(`Content '${contentId}' not found`)
      }

      // Update content
      const updated: Content = {
        ...content,
        data: { ...content.data, ...data },
        metadata: {
          ...content.metadata,
          ...options?.metadata,
          updatedAt: new Date().toISOString()
        },
        taxonomies: { ...content.taxonomies, ...options?.taxonomies },
        relationships: { ...content.relationships, ...options?.relationships },
        version: content.version + 1
      }

      // Validate content
      this.validateContent(updated)

      // Update storage
      this.storage.set(contentId, updated)
      this.addToCache(this.getCacheKey(contentId), updated)
      this.removeFromIndex(contentId)
      this.updateIndex(updated)

      // Save to filesystem
      await this.saveContentToFile(updated)

      const executionTime = Date.now() - startTime

      this.config.logger?.info('Content updated', {
        contentId,
        type: updated.type,
        slug: updated.metadata.slug,
        executionTime
      })

      return {
        success: true,
        data: updated,
        metadata: {
          executionTime,
          cacheHit: false,
          total: 1,
          skip: 0,
          limit: 1,
          hasMore: false,
          contentCount: 1
        }
      }
    } catch (error) {
      const executionTime = Date.now() - startTime
      this.config.logger?.error('Content update failed', { contentId, error, executionTime })

      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      }
    }
  }

  /**
   * Delete content
   */
  public async deleteContent(contentId: string): Promise<ContentResult<boolean>> {
    const startTime = Date.now()

    try {
      const content = this.storage.get(contentId)
      if (!content) {
        throw new Error(`Content '${contentId}' not found`)
      }

      // Remove from storage
      this.storage.delete(contentId)
      this.cache.delete(this.getCacheKey(contentId))
      this.removeFromIndex(contentId)

      // Remove from filesystem
      const storagePath = this.config.storagePaths[0] || './content'
      const contentPath = path.join(storagePath, contentId)
      await fs.rm(contentPath, { recursive: true, force: true })

      const executionTime = Date.now() - startTime

      this.config.logger?.info('Content deleted', {
        contentId,
        type: content.type,
        slug: content.metadata.slug,
        executionTime
      })

      return {
        success: true,
        data: true,
        metadata: {
          executionTime,
          cacheHit: false,
          total: 1,
          skip: 0,
          limit: 1,
          hasMore: false,
          contentCount: 0
        }
      }
    } catch (error) {
      const executionTime = Date.now() - startTime
      this.config.logger?.error('Content deletion failed', { contentId, error, executionTime })

      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      }
    }
  }

  /**
   * Query content
   */
  public async queryContent(query: ContentQuery = {}): Promise<ContentResult<Content[]>> {
    const startTime = Date.now()

    try {
      let results = Array.from(this.storage.values())

      // Apply filters
      if (query.type) {
        results = results.filter(c => c.type === query.type)
      }
      if (query.status) {
        results = results.filter(c => c.status === query.status)
      }
      if (query.workflowState) {
        results = results.filter(c => c.workflowState === query.workflowState)
      }
      if (query.locale) {
        results = results.filter(c => c.locale === query.locale)
      }
      if (query.author) {
        results = results.filter(c => c.metadata.createdBy === query.author)
      }
      if (query.dateRange) {
        results = results.filter(c => {
          const date = new Date(c.metadata.createdAt)
          const start = query.dateRange?.start ? new Date(query.dateRange.start) : new Date(0)
          const end = query.dateRange?.end ? new Date(query.dateRange.end) : new Date()
          return date >= start && date <= end
        })
      }

      // Apply search
      if (query.search && query.searchFields) {
        const searchLower = query.search.toLowerCase()
        results = results.filter(c => {
          return query.searchFields!.some(field => {
            const value = this.getNestedValue(c, field)
            return value && String(value).toLowerCase().includes(searchLower)
          })
        })
      }

      // Apply taxonomy filter
      if (query.taxonomies) {
        results = results.filter(c => {
          for (const [taxonomy, terms] of Object.entries(query.taxonomies!)) {
            const contentTerms = c.taxonomies[taxonomy] || []
            if (!terms.some(term => contentTerms.includes(term))) {
              return false
            }
          }
          return true
        })
      }

      // Apply data filter
      if (query.filter) {
        results = results.filter(c => {
          for (const [key, value] of Object.entries(query.filter!)) {
            if (c.data[key] !== value) {
              return false
            }
          }
          return true
        })
      }

      // Apply sorting
      if (query.sort) {
        results.sort((a, b) => {
          for (const [key, direction] of Object.entries(query.sort!)) {
            const aValue = this.getNestedValue(a, key)
            const bValue = this.getNestedValue(b, key)

            if (aValue < bValue) return direction === 1 ? -1 : 1
            if (aValue > bValue) return direction === 1 ? 1 : -1
          }
          return 0
        })
      }

      // Apply pagination
      const skip = query.skip || 0
      const limit = query.limit || results.length
      const paginated = results.slice(skip, skip + limit)

      const executionTime = Date.now() - startTime

      return {
        success: true,
        data: paginated,
        metadata: {
          executionTime,
          cacheHit: false,
          total: results.length,
          skip,
          limit,
          hasMore: skip + limit < results.length,
          contentCount: paginated.length
        }
      }
    } catch (error) {
      const executionTime = Date.now() - startTime
      this.config.logger?.error('Content query failed', { error, executionTime })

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
   * Clear cache
   */
  public clearCache(): void {
    this.cache.clear()
  }

  /**
   * Get service statistics
   */
  public getStats(): {
    contentCount: number
    typeCount: number
    taxonomyCount: number
    cacheSize: number
    indexSize: number
    contentByType: Record<string, number>
    contentByStatus: Record<string, number>
  } {
    const contentByType: Record<string, number> = {}
    const contentByStatus: Record<string, number> = {}

    for (const content of this.storage.values()) {
      contentByType[content.type] = (contentByType[content.type] || 0) + 1
      contentByStatus[content.status] = (contentByStatus[content.status] || 0) + 1
    }

    return {
      contentCount: this.storage.size,
      typeCount: this.contentTypes.size,
      taxonomyCount: this.taxonomies.size,
      cacheSize: this.cache.size,
      indexSize: this.index.size,
      contentByType,
      contentByStatus
    }
  }

  /**
   * Destroy service instance
   */
  public destroy(): void {
    this.clearCache()
    this.contentTypes.clear()
    this.taxonomies.clear()
    this.workflows.clear()
    this.index.clear()
    this.storage.clear()
  }
}

/**
 * Create content service instance
 */
export function createContentService(config?: Partial<ContentServiceConfig>): ContentService {
  return new ContentService({
    storagePaths: ['./content'],
    enableCaching: true,
    cacheSizeLimit: 1000,
    cacheTTL: 300000,
    enableValidation: true,
    enableVersioning: true,
    enableWorkflows: true,
    enableIndexing: true,
    enableSearch: true,
    enableRelationships: true,
    enableTaxonomies: true,
    enableLocalization: true,
    enableAnalytics: true,
    enableBackups: true,
    defaultTypes: [],
    defaultWorkflowStates: [
      {
        name: 'draft',
        description: 'Draft content',
        type: 'draft',
        permissions: ['author', 'editor'],
        transitions: [
          {
            name: 'submit',
            description: 'Submit for review',
            target: 'review',
            permissions: ['author', 'editor']
          },
          {
            name: 'publish',
            description: 'Publish content',
            target: 'published',
            permissions: ['editor', 'admin']
          }
        ]
      },
      {
        name: 'review',
        description: 'Content under review',
        type: 'review',
        permissions: ['editor', 'admin'],
        transitions: [
          {
            name: 'approve',
            description: 'Approve content',
            target: 'published',
            permissions: ['editor', 'admin']
          },
          {
            name: 'reject',
            description: 'Reject content',
            target: 'draft',
            permissions: ['editor', 'admin']
          }
        ]
      },
      {
        name: 'published',
        description: 'Published content',
        type: 'published',
        permissions: ['public'],
        transitions: [
          {
            name: 'unpublish',
            description: 'Unpublish content',
            target: 'draft',
            permissions: ['editor', 'admin']
          },
          {
            name: 'archive',
            description: 'Archive content',
            target: 'archived',
            permissions: ['editor', 'admin']
          }
        ]
      },
      {
        name: 'archived',
        description: 'Archived content',
        type: 'archived',
        permissions: ['editor', 'admin'],
        transitions: [
          {
            name: 'restore',
            description: 'Restore content',
            target: 'draft',
            permissions: ['editor', 'admin']
          }
        ]
      }
    ],
    logger: console,
    ...config
  })
}