import { promises as fs } from 'fs'
import path from 'path'
import { z } from 'zod'

export interface StorageConfig {
  /** Base directory for data storage */
  basePath: string
  /** Enable compression */
  enableCompression: boolean
  /** Enable encryption */
  enableEncryption: boolean
  /** Enable versioning */
  enableVersioning: boolean
  /** Enable backups */
  enableBackups: boolean
  /** Enable caching */
  enableCaching: boolean
  /** Enable indexing */
  enableIndexing: boolean
  /** Enable validation */
  enableValidation: boolean
  /** Maximum file size in bytes */
  maxFileSize: number
  /** Maximum versions to keep */
  maxVersions: number
  /** Backup interval in milliseconds */
  backupInterval: number
  /** Cache size limit */
  cacheSizeLimit: number
  /** Encryption key */
  encryptionKey?: string
  /** Custom logger */
  logger?: {
    info: (message: string, meta?: any) => void
    warn: (message: string, meta?: any) => void
    error: (message: string, meta?: any) => void
    debug: (message: string, meta?: any) => void
  }
}

export interface StorageOptions {
  /** Collection name */
  collection: string
  /** Schema for validation */
  schema?: z.ZodSchema<any>
  /** Index fields */
  indexes?: string[]
  /** Enable soft deletes */
  softDeletes?: boolean
  /** Enable timestamps */
  timestamps?: boolean
  /** Enable versioning */
  versioning?: boolean
  /** Enable compression */
  compression?: boolean
  /** Enable encryption */
  encryption?: boolean
  /** Custom file naming */
  fileName?: (id: string) => string
}

export interface StorageQuery<T = any> {
  /** Filter criteria */
  filter?: Record<string, any>
  /** Sort criteria */
  sort?: Record<string, 1 | -1>
  /** Pagination */
  skip?: number
  limit?: number
  /** Projection (fields to include/exclude) */
  projection?: Record<string, 0 | 1>
  /** Search text */
  search?: string
  /** Search fields */
  searchFields?: string[]
}

export interface StorageResult<T = any> {
  /** Success status */
  success: boolean
  /** Data */
  data?: T
  /** Error message */
  error?: string
  /** Metadata */
  metadata?: {
    total: number
    skip: number
    limit: number
    hasMore: boolean
    queryTime: number
  }
}

export interface StorageDocument<T = any> {
  /** Document ID */
  id: string
  /** Document data */
  data: T
  /** Created timestamp */
  createdAt: string
  /** Updated timestamp */
  updatedAt: string
  /** Version number */
  version: number
  /** Is deleted */
  deleted?: boolean
  /** Metadata */
  metadata?: Record<string, any>
}

export class FileStorage {
  private config: StorageConfig
  private cache: Map<string, { data: any; timestamp: number; ttl: number }> = new Map()
  private indexes: Map<string, Map<string, string[]>> = new Map()
  private backupTimer?: NodeJS.Timeout

  constructor(config: StorageConfig) {
    this.config = {
      basePath: './data',
      enableCompression: true,
      enableEncryption: false,
      enableVersioning: true,
      enableBackups: true,
      enableCaching: true,
      enableIndexing: true,
      enableValidation: true,
      maxFileSize: 50 * 1024 * 1024, // 50MB
      maxVersions: 10,
      backupInterval: 60 * 60 * 1000, // 1 hour
      cacheSizeLimit: 1000,
      logger: console,
      ...config
    }

    this.initializeStorage()
  }

  /**
   * Initialize storage system
   */
  private async initializeStorage(): Promise<void> {
    try {
      // Create base directory
      await fs.mkdir(this.config.basePath, { recursive: true })

      // Initialize backup timer
      if (this.config.enableBackups) {
        this.startBackupTimer()
      }

      this.config.logger?.info('File storage initialized', {
        basePath: this.config.basePath,
        config: this.config
      })
    } catch (error) {
      this.config.logger?.error('Failed to initialize storage', error)
      throw error
    }
  }

  /**
   * Get collection path
   */
  private getCollectionPath(collection: string): string {
    return path.join(this.config.basePath, collection)
  }

  /**
   * Get document path
   */
  private getDocumentPath(collection: string, id: string, options?: StorageOptions): string {
    const fileName = options?.fileName ? options.fileName(id) : `${id}.json`
    return path.join(this.getCollectionPath(collection), fileName)
  }

  /**
   * Get versions path
   */
  private getVersionsPath(collection: string, id: string): string {
    return path.join(this.getCollectionPath(collection), '.versions', id)
  }

  /**
   * Get cache key
   */
  private getCacheKey(collection: string, id: string): string {
    return `${collection}:${id}`
  }

  /**
   * Compress data
   */
  private async compress(data: string): Promise<string> {
    if (!this.config.enableCompression) return data

    try {
      // Simple compression - in production, use a proper compression library
      return Buffer.from(data).toString('base64')
    } catch (error) {
      this.config.logger?.warn('Compression failed', error)
      return data
    }
  }

  /**
   * Decompress data
   */
  private async decompress(data: string): Promise<string> {
    if (!this.config.enableCompression) return data

    try {
      // Simple decompression - in production, use a proper compression library
      return Buffer.from(data, 'base64').toString()
    } catch (error) {
      this.config.logger?.warn('Decompression failed', error)
      return data
    }
  }

  /**
   * Encrypt data
   */
  private async encrypt(data: string): Promise<string> {
    if (!this.config.enableEncryption || !this.config.encryptionKey) return data

    try {
      // Simple encryption - in production, use proper encryption
      return data.split('').map(char =>
        String.fromCharCode(char.charCodeAt(0) ^ this.config.encryptionKey!.charCodeAt(0))
      ).join('')
    } catch (error) {
      this.config.logger?.warn('Encryption failed', error)
      return data
    }
  }

  /**
   * Decrypt data
   */
  private async decrypt(data: string): Promise<string> {
    if (!this.config.enableEncryption || !this.config.encryptionKey) return data

    try {
      // Simple decryption - in production, use proper decryption
      return data.split('').map(char =>
        String.fromCharCode(char.charCodeAt(0) ^ this.config.encryptionKey!.charCodeAt(0))
      ).join('')
    } catch (error) {
      this.config.logger?.warn('Decryption failed', error)
      return data
    }
  }

  /**
   * Validate data
   */
  private validateData(data: any, schema?: z.ZodSchema<any>): void {
    if (!this.config.enableValidation || !schema) return

    try {
      schema.parse(data)
    } catch (error) {
      if (error instanceof z.ZodError) {
        throw new Error(`Validation failed: ${error.errors.map(e => e.message).join(', ')}`)
      }
      throw error
    }
  }

  /**
   * Add to cache
   */
  private addToCache(key: string, data: any, ttl: number = 300000): void {
    if (!this.config.enableCaching) return

    // Remove oldest entries if cache is full
    if (this.cache.size >= this.config.cacheSizeLimit) {
      const oldestKey = this.cache.keys().next().value
      this.cache.delete(oldestKey)
    }

    this.cache.set(key, {
      data,
      timestamp: Date.now(),
      ttl
    })
  }

  /**
   * Get from cache
   */
  private getFromCache(key: string): any | null {
    if (!this.config.enableCaching) return null

    const cached = this.cache.get(key)
    if (!cached) return null

    if (Date.now() - cached.timestamp > cached.ttl) {
      this.cache.delete(key)
      return null
    }

    return cached.data
  }

  /**
   * Update index
   */
  private updateIndex(collection: string, document: StorageDocument): void {
    if (!this.config.enableIndexing) return

    const indexKey = `${collection}:${document.id}`

    for (const [key, value] of Object.entries(document.data)) {
      const fieldIndex = `${collection}:${key}`

      if (!this.indexes.has(fieldIndex)) {
        this.indexes.set(fieldIndex, new Map())
      }

      const index = this.indexes.get(fieldIndex)!
      const valueStr = String(value)

      if (!index.has(valueStr)) {
        index.set(valueStr, [])
      }

      const documents = index.get(valueStr)!
      if (!documents.includes(indexKey)) {
        documents.push(indexKey)
      }
    }
  }

  /**
   * Create collection
   */
  async createCollection(collection: string, options?: StorageOptions): Promise<void> {
    const collectionPath = this.getCollectionPath(collection)

    try {
      await fs.mkdir(collectionPath, { recursive: true })

      if (options?.versioning) {
        await fs.mkdir(path.join(collectionPath, '.versions'), { recursive: true })
      }

      this.config.logger?.info('Collection created', { collection, options })
    } catch (error) {
      this.config.logger?.error('Failed to create collection', { collection, error })
      throw error
    }
  }

  /**
   * Create document
   */
  async create<T = any>(
    collection: string,
    id: string,
    data: T,
    options?: StorageOptions
  ): Promise<StorageResult<StorageDocument<T>>> {
    const startTime = Date.now()

    try {
      // Validate data
      if (options?.schema) {
        this.validateData(data, options.schema)
      }

      const documentPath = this.getDocumentPath(collection, id, options)

      // Check if document exists
      try {
        await fs.access(documentPath)
        throw new Error(`Document with id '${id}' already exists`)
      } catch (error) {
        if ((error as any).code !== 'ENOENT') {
          throw error
        }
      }

      // Create document
      const document: StorageDocument<T> = {
        id,
        data,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        version: 1,
        deleted: false
      }

      // Add timestamps if enabled
      if (options?.timestamps) {
        document.metadata = { ...document.metadata, createdAt: document.createdAt, updatedAt: document.updatedAt }
      }

      // Process data
      let processedData = JSON.stringify(document)
      processedData = await this.compress(processedData)
      processedData = await this.encrypt(processedData)

      // Write file
      await fs.writeFile(documentPath, processedData)

      // Update cache
      this.addToCache(this.getCacheKey(collection, id), document)

      // Update index
      if (this.config.enableIndexing) {
        this.updateIndex(collection, document)
      }

      // Create version if enabled
      if (options?.versioning) {
        await this.createVersion(collection, id, document)
      }

      this.config.logger?.info('Document created', { collection, id, duration: Date.now() - startTime })

      return {
        success: true,
        data: document,
        metadata: {
          total: 1,
          skip: 0,
          limit: 1,
          hasMore: false,
          queryTime: Date.now() - startTime
        }
      }
    } catch (error) {
      this.config.logger?.error('Failed to create document', { collection, id, error })
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      }
    }
  }

  /**
   * Read document
   */
  async read<T = any>(
    collection: string,
    id: string,
    options?: StorageOptions
  ): Promise<StorageResult<StorageDocument<T>>> {
    const startTime = Date.now()

    try {
      // Check cache first
      const cacheKey = this.getCacheKey(collection, id)
      const cached = this.getFromCache(cacheKey)
      if (cached) {
        return {
          success: true,
          data: cached,
          metadata: {
            total: 1,
            skip: 0,
            limit: 1,
            hasMore: false,
            queryTime: Date.now() - startTime
          }
        }
      }

      const documentPath = this.getDocumentPath(collection, id, options)

      // Read file
      let fileData = await fs.readFile(documentPath, 'utf-8')

      // Process data
      fileData = await this.decrypt(fileData)
      fileData = await this.decompress(fileData)

      const document: StorageDocument<T> = JSON.parse(fileData)

      // Check if soft deleted
      if (options?.softDeletes && document.deleted) {
        throw new Error('Document not found')
      }

      // Update cache
      this.addToCache(cacheKey, document)

      this.config.logger?.debug('Document read', { collection, id, duration: Date.now() - startTime })

      return {
        success: true,
        data: document,
        metadata: {
          total: 1,
          skip: 0,
          limit: 1,
          hasMore: false,
          queryTime: Date.now() - startTime
        }
      }
    } catch (error) {
      this.config.logger?.error('Failed to read document', { collection, id, error })
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      }
    }
  }

  /**
   * Update document
   */
  async update<T = any>(
    collection: string,
    id: string,
    data: Partial<T>,
    options?: StorageOptions
  ): Promise<StorageResult<StorageDocument<T>>> {
    const startTime = Date.now()

    try {
      // Read existing document
      const existingResult = await this.read<T>(collection, id, options)
      if (!existingResult.success || !existingResult.data) {
        throw new Error('Document not found')
      }

      const existing = existingResult.data

      // Validate data
      if (options?.schema) {
        this.validateData({ ...existing.data, ...data }, options.schema)
      }

      // Create updated document
      const updated: StorageDocument<T> = {
        ...existing,
        data: { ...existing.data, ...data },
        updatedAt: new Date().toISOString(),
        version: existing.version + 1
      }

      // Update timestamps if enabled
      if (options?.timestamps) {
        updated.metadata = { ...updated.metadata, updatedAt: updated.updatedAt }
      }

      // Process data
      let processedData = JSON.stringify(updated)
      processedData = await this.compress(processedData)
      processedData = await this.encrypt(processedData)

      // Write file
      const documentPath = this.getDocumentPath(collection, id, options)
      await fs.writeFile(documentPath, processedData)

      // Update cache
      this.addToCache(this.getCacheKey(collection, id), updated)

      // Update index
      if (this.config.enableIndexing) {
        this.updateIndex(collection, updated)
      }

      // Create version if enabled
      if (options?.versioning) {
        await this.createVersion(collection, id, updated)
      }

      this.config.logger?.info('Document updated', { collection, id, duration: Date.now() - startTime })

      return {
        success: true,
        data: updated,
        metadata: {
          total: 1,
          skip: 0,
          limit: 1,
          hasMore: false,
          queryTime: Date.now() - startTime
        }
      }
    } catch (error) {
      this.config.logger?.error('Failed to update document', { collection, id, error })
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      }
    }
  }

  /**
   * Delete document
   */
  async delete<T = any>(
    collection: string,
    id: string,
    options?: StorageOptions
  ): Promise<StorageResult<boolean>> {
    const startTime = Date.now()

    try {
      if (options?.softDeletes) {
        // Soft delete
        const result = await this.update(collection, id, { deleted: true } as any, options)
        if (!result.success) {
          return result
        }

        this.config.logger?.info('Document soft deleted', { collection, id, duration: Date.now() - startTime })
        return {
          success: true,
          data: true,
          metadata: {
            total: 1,
            skip: 0,
            limit: 1,
            hasMore: false,
            queryTime: Date.now() - startTime
          }
        }
      }

      // Hard delete
      const documentPath = this.getDocumentPath(collection, id, options)
      await fs.unlink(documentPath)

      // Remove from cache
      this.cache.delete(this.getCacheKey(collection, id))

      // Remove versions if enabled
      if (options?.versioning) {
        const versionsPath = this.getVersionsPath(collection, id)
        try {
          await fs.rm(versionsPath, { recursive: true, force: true })
        } catch (error) {
          this.config.logger?.warn('Failed to delete versions', { collection, id, error })
        }
      }

      this.config.logger?.info('Document deleted', { collection, id, duration: Date.now() - startTime })

      return {
        success: true,
        data: true,
        metadata: {
          total: 1,
          skip: 0,
          limit: 1,
          hasMore: false,
          queryTime: Date.now() - startTime
        }
      }
    } catch (error) {
      this.config.logger?.error('Failed to delete document', { collection, id, error })
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      }
    }
  }

  /**
   * Query documents
   */
  async query<T = any>(
    collection: string,
    query: StorageQuery<T> = {},
    options?: StorageOptions
  ): Promise<StorageResult<StorageDocument<T>[]>> {
    const startTime = Date.now()

    try {
      const collectionPath = this.getCollectionPath(collection)
      const files = await fs.readdir(collectionPath)

      // Filter out system files and directories
      const documentFiles = files.filter(file =>
        file.endsWith('.json') && !file.startsWith('.') && file !== '.versions'
      )

      const results: StorageDocument<T>[] = []
      const skip = query.skip || 0
      const limit = query.limit || documentFiles.length

      for (const file of documentFiles) {
        try {
          const id = file.replace('.json', '')
          const result = await this.read<T>(collection, id, options)

          if (result.success && result.data) {
            const document = result.data

            // Apply filters
            if (query.filter) {
              let matches = true
              for (const [key, value] of Object.entries(query.filter)) {
                if (document.data[key] !== value) {
                  matches = false
                  break
                }
              }
              if (!matches) continue
            }

            // Apply search
            if (query.search && query.searchFields) {
              let matches = false
              const searchLower = query.search.toLowerCase()

              for (const field of query.searchFields) {
                const value = document.data[field]
                if (value && String(value).toLowerCase().includes(searchLower)) {
                  matches = true
                  break
                }
              }

              if (!matches) continue
            }

            // Apply projection
            if (query.projection) {
              const projected: any = {}
              for (const [key, include] of Object.entries(query.projection)) {
                if (include === 1) {
                  projected[key] = document.data[key]
                }
              }
              document.data = projected
            }

            results.push(document)
          }
        } catch (error) {
          this.config.logger?.warn('Failed to read document during query', { collection, file, error })
        }
      }

      // Apply sorting
      if (query.sort) {
        results.sort((a, b) => {
          for (const [key, direction] of Object.entries(query.sort!)) {
            const aValue = a.data[key]
            const bValue = b.data[key]

            if (aValue < bValue) return direction === 1 ? -1 : 1
            if (aValue > bValue) return direction === 1 ? 1 : -1
          }
          return 0
        })
      }

      // Apply pagination
      const paginated = results.slice(skip, skip + limit)
      const total = results.length

      this.config.logger?.info('Query executed', {
        collection,
        query,
        results: paginated.length,
        total,
        duration: Date.now() - startTime
      })

      return {
        success: true,
        data: paginated,
        metadata: {
          total,
          skip,
          limit,
          hasMore: skip + limit < total,
          queryTime: Date.now() - startTime
        }
      }
    } catch (error) {
      this.config.logger?.error('Failed to query documents', { collection, query, error })
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      }
    }
  }

  /**
   * Create version
   */
  private async createVersion<T = any>(
    collection: string,
    id: string,
    document: StorageDocument<T>
  ): Promise<void> {
    try {
      const versionsPath = this.getVersionsPath(collection, id)
      await fs.mkdir(versionsPath, { recursive: true })

      const versionPath = path.join(versionsPath, `v${document.version}.json`)
      const versionData = JSON.stringify(document)

      await fs.writeFile(versionPath, versionData)

      // Clean up old versions
      const versionFiles = await fs.readdir(versionsPath)
      if (versionFiles.length > this.config.maxVersions) {
        const sortedVersions = versionFiles
          .filter(file => file.endsWith('.json'))
          .sort()
          .slice(0, -this.config.maxVersions)

        for (const oldVersion of sortedVersions) {
          await fs.unlink(path.join(versionsPath, oldVersion))
        }
      }
    } catch (error) {
      this.config.logger?.warn('Failed to create version', { collection, id, error })
    }
  }

  /**
   * Get document versions
   */
  async getVersions<T = any>(
    collection: string,
    id: string
  ): Promise<StorageResult<StorageDocument<T>[]>> {
    try {
      const versionsPath = this.getVersionsPath(collection, id)
      const versionFiles = await fs.readdir(versionsPath)

      const versions: StorageDocument<T>[] = []
      for (const file of versionFiles) {
        if (file.endsWith('.json')) {
          const versionPath = path.join(versionsPath, file)
          const versionData = await fs.readFile(versionPath, 'utf-8')
          versions.push(JSON.parse(versionData))
        }
      }

      return {
        success: true,
        data: versions.sort((a, b) => b.version - a.version)
      }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      }
    }
  }

  /**
   * Create backup
   */
  async createBackup(): Promise<void> {
    try {
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-')
      const backupPath = path.join(this.config.basePath, '..', 'backups', `backup-${timestamp}`)

      await fs.mkdir(backupPath, { recursive: true })

      // Copy all collections
      const collections = await fs.readdir(this.config.basePath)
      for (const collection of collections) {
        const sourcePath = path.join(this.config.basePath, collection)
        const destPath = path.join(backupPath, collection)

        await fs.cp(sourcePath, destPath, { recursive: true })
      }

      this.config.logger?.info('Backup created', { backupPath, timestamp })
    } catch (error) {
      this.config.logger?.error('Failed to create backup', error)
      throw error
    }
  }

  /**
   * Start backup timer
   */
  private startBackupTimer(): void {
    this.backupTimer = setInterval(() => {
      this.createBackup().catch(error => {
        this.config.logger?.error('Auto backup failed', error)
      })
    }, this.config.backupInterval)
  }

  /**
   * Restore from backup
   */
  async restoreBackup(backupPath: string): Promise<void> {
    try {
      // Stop backup timer
      if (this.backupTimer) {
        clearInterval(this.backupTimer)
      }

      // Restore backup
      await fs.cp(backupPath, this.config.basePath, { recursive: true })

      // Restart backup timer
      if (this.config.enableBackups) {
        this.startBackupTimer()
      }

      this.config.logger?.info('Backup restored', { backupPath })
    } catch (error) {
      this.config.logger?.error('Failed to restore backup', error)
      throw error
    }
  }

  /**
   * Clear cache
   */
  clearCache(): void {
    this.cache.clear()
  }

  /**
   * Get storage statistics
   */
  async getStats(): Promise<{
    collections: number
    documents: number
    cacheSize: number
    indexSize: number
    totalSize: number
  }> {
    try {
      const collections = await fs.readdir(this.config.basePath)
      let documents = 0
      let totalSize = 0

      for (const collection of collections) {
        const collectionPath = path.join(this.config.basePath, collection)
        const stats = await fs.stat(collectionPath)

        if (stats.isDirectory()) {
          const files = await fs.readdir(collectionPath)
          const documentFiles = files.filter(file => file.endsWith('.json') && !file.startsWith('.'))
          documents += documentFiles.length

          for (const file of documentFiles) {
            const filePath = path.join(collectionPath, file)
            const fileStats = await fs.stat(filePath)
            totalSize += fileStats.size
          }
        }
      }

      return {
        collections: collections.length,
        documents,
        cacheSize: this.cache.size,
        indexSize: this.indexes.size,
        totalSize
      }
    } catch (error) {
      this.config.logger?.error('Failed to get storage stats', error)
      throw error
    }
  }

  /**
   * Destroy storage instance
   */
  destroy(): void {
    if (this.backupTimer) {
      clearInterval(this.backupTimer)
    }
    this.cache.clear()
    this.indexes.clear()
  }
}

/**
 * Create file storage instance
 */
export function createFileStorage(config?: Partial<StorageConfig>): FileStorage {
  return new FileStorage({
    basePath: './data',
    enableCompression: true,
    enableEncryption: false,
    enableVersioning: true,
    enableBackups: true,
    enableCaching: true,
    enableIndexing: true,
    enableValidation: true,
    maxFileSize: 50 * 1024 * 1024,
    maxVersions: 10,
    backupInterval: 60 * 60 * 1000,
    cacheSizeLimit: 1000,
    logger: console,
    ...config
  })
}