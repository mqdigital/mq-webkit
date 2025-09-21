import { BlogRepository } from './repository.js'
import { BlogValidator } from './validator.js'
import type { BlogPost, CreateBlogPostRequest, UpdateBlogPostRequest } from '../../types/models.js'
import type {
	BlogModuleConfig,
	BlogPostFilters,
	BlogPostStats,
	BlogSearchOptions,
	BlogRelatedPostsOptions,
	BlogRSSConfig,
	BlogAnalytics
} from './types.js'

export class BlogService {
	constructor(
		private repository: BlogRepository,
		private validator: BlogValidator,
		private config: BlogModuleConfig
	) {}

	/**
	 * Get all blog posts with filtering and pagination
	 */
	async getPosts(options: BlogPostFilters = {}) {
		return this.repository.findAll(options)
	}

	/**
	 * Get a single blog post by ID or slug
	 */
	async getPost(identifier: string, bySlug: boolean = false) {
		if (bySlug) {
			return this.repository.findBySlug(identifier)
		}
		return this.repository.findById(identifier)
	}

	/**
	 * Create a new blog post
	 */
	async createPost(postData: CreateBlogPostRequest, author: string) {
		const validation = this.validator.validate(postData)
		if (!validation.isValid) {
			throw new Error(`Validation failed: ${validation.errors.join(', ')}`)
		}

		// Generate slug if not provided
		const slug = postData.slug || this.generateSlug(postData.title)

		// Generate excerpt if not provided
		const excerpt = postData.excerpt || this.generateExcerpt(postData.content)

		const post: BlogPost = {
			id: this.generateId(),
			slug,
			title: postData.title,
			content: postData.content,
			excerpt,
			author,
			publishedAt: postData.status === 'published' ? new Date() : undefined,
			updatedAt: new Date(),
			createdAt: new Date(),
			featured: postData.featured || false,
			category: postData.category || 'general',
			tags: postData.tags || [],
			image: postData.image || '',
			status: postData.status || 'draft'
		}

		return this.repository.create(post)
	}

	/**
	 * Update an existing blog post
	 */
	async updatePost(id: string, updateData: UpdateBlogPostRequest) {
		const existingPost = await this.getPost(id)
		if (!existingPost) {
			throw new Error('Post not found')
		}

		const validation = this.validator.validateUpdate(updateData)
		if (!validation.isValid) {
			throw new Error(`Validation failed: ${validation.errors.join(', ')}`)
		}

		// Generate new slug if title changed and slug not provided
		let slug = existingPost.slug
		if (updateData.title && updateData.title !== existingPost.title && !updateData.slug) {
			slug = this.generateSlug(updateData.title)
		} else if (updateData.slug) {
			slug = updateData.slug
		}

		const updatedPost: Partial<BlogPost> = {
			...updateData,
			slug,
			updatedAt: new Date()
		}

		// Handle status changes
		if (updateData.status === 'published' && existingPost.status !== 'published') {
			updatedPost.publishedAt = new Date()
		}

		return this.repository.update(id, updatedPost)
	}

	/**
	 * Delete a blog post
	 */
	async deletePost(id: string, permanent: boolean = false) {
		if (permanent) {
			return this.repository.delete(id)
		} else {
			// Soft delete by archiving
			return this.repository.update(id, { status: 'archived', updatedAt: new Date() })
		}
	}

	/**
	 * Get blog post categories
	 */
	async getCategories() {
		return this.repository.getCategories()
	}

	/**
	 * Get blog post tags
	 */
	async getTags() {
		return this.repository.getTags()
	}

	/**
	 * Get blog statistics
	 */
	async getStats(): Promise<BlogPostStats> {
		return this.repository.getStats()
	}

	/**
	 * Generate RSS feed
	 */
	async generateRSS(rssConfig?: Partial<BlogRSSConfig>) {
		const posts = await this.getPosts({
			status: 'published',
			limit: 20,
			sortBy: 'publishedAt',
			sortOrder: 'desc'
		})

		const config: BlogRSSConfig = {
			title: rssConfig?.title || 'Blog RSS Feed',
			description: rssConfig?.description || 'Latest blog posts',
			link: rssConfig?.link || 'https://example.com/blog',
			language: rssConfig?.language || 'en-us',
			...rssConfig
		}

		return this.generateRSSXML(posts, config)
	}

	/**
	 * Search blog posts
	 */
	async search(query: string, options: BlogSearchOptions = {}) {
		return this.repository.search(query, options)
	}

	/**
	 * Get related posts
	 */
	async getRelatedPosts(postId: string, options: BlogRelatedPostsOptions = {}) {
		const post = await this.getPost(postId)
		if (!post) {
			throw new Error('Post not found')
		}

		return this.repository.findRelated(post, options)
	}

	/**
	 * Publish a draft post
	 */
	async publishPost(id: string) {
		return this.repository.update(id, {
			status: 'published',
			publishedAt: new Date(),
			updatedAt: new Date()
		})
	}

	/**
	 * Unpublish a post (move to draft)
	 */
	async unpublishPost(id: string) {
		return this.repository.update(id, {
			status: 'draft',
			publishedAt: undefined,
			updatedAt: new Date()
		})
	}

	/**
	 * Archive a post
	 */
	async archivePost(id: string) {
		return this.repository.update(id, {
			status: 'archived',
			updatedAt: new Date()
		})
	}

	/**
	 * Get posts by author
	 */
	async getPostsByAuthor(author: string, options: Omit<BlogPostFilters, 'author'> = {}) {
		return this.getPosts({ ...options, author })
	}

	/**
	 * Get featured posts
	 */
	async getFeaturedPosts(options: { limit?: number; category?: string } = {}) {
		return this.getPosts({
			...options,
			featured: true,
			status: 'published'
		})
	}

	/**
	 * Get recent posts
	 */
	async getRecentPosts(options: { limit?: number; days?: number } = {}) {
		const dateFrom = options.days ? new Date(Date.now() - options.days * 24 * 60 * 60 * 1000) : undefined

		return this.getPosts({
			...options,
			dateFrom,
			status: 'published',
			sortBy: 'publishedAt',
			sortOrder: 'desc'
		})
	}

	/**
	 * Get popular posts (by views or engagement)
	 */
	async getPopularPosts(options: { limit?: number; period?: 'week' | 'month' | 'year' | 'all' } = {}) {
		// For now, we'll use a simple approach based on published date
		// In a real implementation, this would use view counts or engagement metrics
		return this.getPosts({
			...options,
			status: 'published',
			sortBy: 'publishedAt',
			sortOrder: 'desc'
		})
	}

	/**
	 * Get blog analytics
	 */
	async getAnalytics(): Promise<BlogAnalytics> {
		// Mock analytics data for now
		return {
			views: 15420,
			uniqueViews: 8930,
			comments: 342,
			shares: 156,
			likes: 892,
			readTime: 3.2,
			bounceRate: 35.5,
			popularPosts: [
				{ id: 'post-1', title: 'Getting Started with SvelteKit', views: 1250, engagement: 89 },
				{ id: 'post-2', title: 'Modern Web Development', views: 980, engagement: 76 },
				{ id: 'post-3', title: 'TypeScript Best Practices', views: 856, engagement: 65 }
			],
			dailyStats: [
				{ date: new Date(), views: 120, comments: 5, shares: 8 },
				{ date: new Date(Date.now() - 24 * 60 * 60 * 1000), views: 98, comments: 3, shares: 6 }
			],
			categoriesPerformance: {
				Technology: { views: 8500, posts: 18, engagement: 82 },
				Design: { views: 4200, posts: 12, engagement: 76 },
				Business: { views: 2720, posts: 8, engagement: 68 }
			},
			authorsPerformance: {
				'Alex Thompson': { views: 6800, posts: 15, engagement: 85 },
				'Maria Garcia': { views: 5200, posts: 12, engagement: 78 },
				'David Kim': { views: 3420, posts: 8, engagement: 72 }
			}
		}
	}

	/**
	 * Helper methods
	 */
	private generateSlug(title: string): string {
		return title
			.toLowerCase()
			.replace(/[^a-z0-9\s-]/g, '')
			.replace(/\s+/g, '-')
			.replace(/-+/g, '-')
			.trim()
	}

	private generateExcerpt(content: string): string {
		// Remove HTML tags and get plain text
		const plainText = content.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim()

		if (plainText.length <= this.config.maxExcerptLength) {
			return plainText
		}

		// Find the last space before the limit
		const lastSpace = plainText.lastIndexOf(' ', this.config.maxExcerptLength)
		if (lastSpace === -1) {
			return plainText.substring(0, this.config.maxExcerptLength) + '...'
		}

		return plainText.substring(0, lastSpace) + '...'
	}

	private generateId(): string {
		return `post_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
	}

	private generateRSSXML(posts: BlogPost[], config: BlogRSSConfig): string {
		const items = posts.map(post => this.generateRSSItem(post, config.link)).join('\n')

		return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${this.escapeXml(config.title)}</title>
    <description>${this.escapeXml(config.description)}</description>
    <link>${config.link}</link>
    <atom:link href="${config.link}/rss" rel="self" type="application/rss+xml"/>
    <language>${config.language || 'en-us'}</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
    <generator>WebKit Blog Module</generator>
    ${items}
  </channel>
</rss>`
	}

	private generateRSSItem(post: BlogPost, siteUrl: string): string {
		const link = `${siteUrl}/${post.slug}`
		const pubDate = post.publishedAt ? post.publishedAt.toUTCString() : post.createdAt.toUTCString()

		return `<item>
    <title>${this.escapeXml(post.title)}</title>
    <description>${this.escapeXml(post.excerpt)}</description>
    <link>${link}</link>
    <guid isPermaLink="true">${link}</guid>
    <pubDate>${pubDate}</pubDate>
    <author>${this.escapeXml(post.author)}</author>
    ${post.category ? `<category>${this.escapeXml(post.category)}</category>` : ''}
    ${post.tags.map(tag => `<category>${this.escapeXml(tag)}</category>`).join('\n    ')}
    <content:encoded xmlns:content="http://purl.org/rss/1.0/modules/content/"><![CDATA[${post.content}]]></content:encoded>
  </item>`
	}

	private escapeXml(text: string): string {
		return text
			.replace(/&/g, '&amp;')
			.replace(/</g, '&lt;')
			.replace(/>/g, '&gt;')
			.replace(/"/g, '&quot;')
			.replace(/'/g, '&apos;')
	}
}