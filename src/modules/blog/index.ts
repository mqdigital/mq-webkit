import { BlogService } from './service.js'
import { BlogRepository } from './repository.js'
import { BlogValidator } from './validator.js'
import type { BlogPost, CreateBlogPostRequest, UpdateBlogPostRequest } from '../../types/models.js'
import type { BlogModuleConfig } from './types.js'

export class BlogModule {
	private service: BlogService
	private repository: BlogRepository
	private validator: BlogValidator
	private config: BlogModuleConfig

	constructor(config?: Partial<BlogModuleConfig>) {
		this.config = {
			storagePath: 'content/blog',
			imagePath: 'static/images/blog',
			defaultAuthor: 'Anonymous',
			maxExcerptLength: 200,
			enableComments: true,
			enableRss: true,
			enableCategories: true,
			enableTags: true,
			...config
		}

		this.repository = new BlogRepository(this.config.storagePath)
		this.validator = new BlogValidator(this.config)
		this.service = new BlogService(this.repository, this.validator, this.config)
	}

	/**
	 * Get all blog posts with filtering and pagination
	 */
	async getPosts(options?: {
		page?: number
		limit?: number
		category?: string
		tags?: string[]
		author?: string
		status?: 'draft' | 'published' | 'archived'
		featured?: boolean
		search?: string
		sortBy?: 'publishedAt' | 'createdAt' | 'updatedAt' | 'title'
		sortOrder?: 'asc' | 'desc'
	}) {
		return this.service.getPosts(options)
	}

	/**
	 * Get a single blog post by ID or slug
	 */
	async getPost(identifier: string, bySlug: boolean = false) {
		return this.service.getPost(identifier, bySlug)
	}

	/**
	 * Create a new blog post
	 */
	async createPost(postData: CreateBlogPostRequest, author?: string) {
		return this.service.createPost(postData, author || this.config.defaultAuthor)
	}

	/**
	 * Update an existing blog post
	 */
	async updatePost(id: string, updateData: UpdateBlogPostRequest) {
		return this.service.updatePost(id, updateData)
	}

	/**
	 * Delete a blog post
	 */
	async deletePost(id: string, permanent: boolean = false) {
		return this.service.deletePost(id, permanent)
	}

	/**
	 * Get blog post categories
	 */
	async getCategories() {
		return this.service.getCategories()
	}

	/**
	 * Get blog post tags
	 */
	async getTags() {
		return this.service.getTags()
	}

	/**
	 * Get blog statistics
	 */
	async getStats() {
		return this.service.getStats()
	}

	/**
	 * Generate RSS feed
	 */
	async generateRSS() {
		if (!this.config.enableRss) {
			throw new Error('RSS feed is disabled in module configuration')
		}
		return this.service.generateRSS()
	}

	/**
	 * Search blog posts
	 */
	async search(query: string, options?: {
		limit?: number
		fields?: ('title' | 'content' | 'excerpt' | 'tags')[]
		fuzzy?: boolean
	}) {
		return this.service.search(query, options)
	}

	/**
	 * Get related posts
	 */
	async getRelatedPosts(postId: string, options?: {
		limit?: number
		byCategory?: boolean
		byTags?: boolean
	}) {
		return this.service.getRelatedPosts(postId, options)
	}

	/**
	 * Publish a draft post
	 */
	async publishPost(id: string) {
		return this.service.publishPost(id)
	}

	/**
	 * Unpublish a post (move to draft)
	 */
	async unpublishPost(id: string) {
		return this.service.unpublishPost(id)
	}

	/**
	 * Archive a post
	 */
	async archivePost(id: string) {
		return this.service.archivePost(id)
	}

	/**
	 * Get posts by author
	 */
	async getPostsByAuthor(author: string, options?: {
		page?: number
		limit?: number
		status?: 'draft' | 'published' | 'archived'
	}) {
		return this.service.getPostsByAuthor(author, options)
	}

	/**
	 * Get featured posts
	 */
	async getFeaturedPosts(options?: {
		limit?: number
		category?: string
	}) {
		return this.service.getFeaturedPosts(options)
	}

	/**
	 * Get recent posts
	 */
	async getRecentPosts(options?: {
		limit?: number
		days?: number
	}) {
		return this.service.getRecentPosts(options)
	}

	/**
	 * Get popular posts (by views or engagement)
	 */
	async getPopularPosts(options?: {
		limit?: number
		period?: 'week' | 'month' | 'year' | 'all'
	}) {
		return this.service.getPopularPosts(options)
	}

	/**
	 * Validate blog post data
	 */
	validate(postData: Partial<BlogPost>) {
		return this.validator.validate(postData)
	}

	/**
	 * Get module configuration
	 */
	getConfig() {
		return { ...this.config }
	}

	/**
	 * Update module configuration
	 */
	updateConfig(newConfig: Partial<BlogModuleConfig>) {
		this.config = { ...this.config, ...newConfig }
	}
}