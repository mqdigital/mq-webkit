import { existsSync, mkdirSync, readFileSync, writeFileSync, unlinkSync, readdirSync, statSync } from 'node:fs'
import { join, dirname } from 'node:path'
import type { BlogPost, CreateBlogPostRequest, UpdateBlogPostRequest } from '../../types/models.js'
import type {
	BlogPostFilters,
	BlogPostStats,
	BlogSearchOptions,
	BlogRelatedPostsOptions
} from './types.js'

export class BlogRepository {
	private storagePath: string

	constructor(storagePath: string) {
		this.storagePath = storagePath
		this.ensureStorageDirectory()
	}

	/**
	 * Find all blog posts with filtering and pagination
	 */
	async findAll(options: BlogPostFilters = {}): Promise<{
		posts: BlogPost[]
		total: number
		page: number
		limit: number
		hasNext: boolean
	}> {
		const {
			page = 1,
			limit = 10,
			category,
			tags,
			author,
			status,
			featured,
			search,
			sortBy = 'publishedAt',
			sortOrder = 'desc',
			dateFrom,
			dateTo
		} = options

		let posts = await this.loadAllPosts()

		// Apply filters
		if (category) {
			posts = posts.filter(post => post.category.toLowerCase() === category.toLowerCase())
		}

		if (tags && tags.length > 0) {
			posts = posts.filter(post =>
				tags.some(tag => post.tags.some(postTag =>
					postTag.toLowerCase() === tag.toLowerCase()
				))
			)
		}

		if (author) {
			posts = posts.filter(post => post.author.toLowerCase().includes(author.toLowerCase()))
		}

		if (status) {
			posts = posts.filter(post => post.status === status)
		}

		if (featured !== undefined) {
			posts = posts.filter(post => post.featured === featured)
		}

		if (search) {
			const searchLower = search.toLowerCase()
			posts = posts.filter(post =>
				post.title.toLowerCase().includes(searchLower) ||
				post.content.toLowerCase().includes(searchLower) ||
				post.excerpt.toLowerCase().includes(searchLower) ||
				post.tags.some(tag => tag.toLowerCase().includes(searchLower))
			)
		}

		if (dateFrom) {
			posts = posts.filter(post => {
				const postDate = post.publishedAt || post.createdAt
				return postDate >= dateFrom!
			})
		}

		if (dateTo) {
			posts = posts.filter(post => {
				const postDate = post.publishedAt || post.createdAt
				return postDate <= dateTo!
			})
		}

		// Sort posts
		posts.sort((a, b) => {
			let aValue: any, bValue: any

			switch (sortBy) {
				case 'title':
					aValue = a.title.toLowerCase()
					bValue = b.title.toLowerCase()
					break
				case 'createdAt':
					aValue = a.createdAt.getTime()
					bValue = b.createdAt.getTime()
					break
				case 'updatedAt':
					aValue = a.updatedAt.getTime()
					bValue = b.updatedAt.getTime()
					break
				case 'publishedAt':
				default:
					aValue = (a.publishedAt || a.createdAt).getTime()
					bValue = (b.publishedAt || b.createdAt).getTime()
			}

			if (sortOrder === 'asc') {
				return aValue < bValue ? -1 : aValue > bValue ? 1 : 0
			} else {
				return aValue > bValue ? -1 : aValue < bValue ? 1 : 0
			}
		})

		// Apply pagination
		const total = posts.length
		const startIndex = (page - 1) * limit
		const endIndex = startIndex + limit
		const paginatedPosts = posts.slice(startIndex, endIndex)

		return {
			posts: paginatedPosts,
			total,
			page,
			limit,
			hasNext: endIndex < total
		}
	}

	/**
	 * Find a blog post by ID
	 */
	async findById(id: string): Promise<BlogPost | null> {
		const posts = await this.loadAllPosts()
		return posts.find(post => post.id === id) || null
	}

	/**
	 * Find a blog post by slug
	 */
	async findBySlug(slug: string): Promise<BlogPost | null> {
		const posts = await this.loadAllPosts()
		return posts.find(post => post.slug === slug) || null
	}

	/**
	 * Create a new blog post
	 */
	async create(post: BlogPost): Promise<BlogPost> {
		const posts = await this.loadAllPosts()

		// Check for duplicate slug
		if (posts.some(p => p.slug === post.slug)) {
			throw new Error(`Post with slug "${post.slug}" already exists`)
		}

		posts.push(post)
		await this.saveAllPosts(posts)

		return post
	}

	/**
	 * Update an existing blog post
	 */
	async update(id: string, updateData: Partial<UpdateBlogPostRequest>): Promise<BlogPost> {
		const posts = await this.loadAllPosts()
		const postIndex = posts.findIndex(post => post.id === id)

		if (postIndex === -1) {
			throw new Error('Post not found')
		}

		const existingPost = posts[postIndex]
		const updatedPost = {
			...existingPost,
			...updateData,
			updatedAt: new Date()
		}

		// Check for slug conflict if slug is being updated
		if (updateData.slug && updateData.slug !== existingPost.slug) {
			const slugConflict = posts.find(p => p.id !== id && p.slug === updateData.slug)
			if (slugConflict) {
				throw new Error(`Post with slug "${updateData.slug}" already exists`)
			}
		}

		posts[postIndex] = updatedPost
		await this.saveAllPosts(posts)

		return updatedPost
	}

	/**
	 * Delete a blog post
	 */
	async delete(id: string): Promise<void> {
		const posts = await this.loadAllPosts()
		const filteredPosts = posts.filter(post => post.id !== id)

		if (filteredPosts.length === posts.length) {
			throw new Error('Post not found')
		}

		await this.saveAllPosts(filteredPosts)
	}

	/**
	 * Get all categories
	 */
	async getCategories(): Promise<Array<{ name: string; count: number }>> {
		const posts = await this.loadAllPosts()
		const categoryMap = new Map<string, number>()

		posts.forEach(post => {
			const count = categoryMap.get(post.category) || 0
			categoryMap.set(post.category, count + 1)
		})

		return Array.from(categoryMap.entries()).map(([name, count]) => ({ name, count }))
	}

	/**
	 * Get all tags
	 */
	async getTags(): Promise<Array<{ name: string; count: number }>> {
		const posts = await this.loadAllPosts()
		const tagMap = new Map<string, number>()

		posts.forEach(post => {
			post.tags.forEach(tag => {
				const count = tagMap.get(tag) || 0
				tagMap.set(tag, count + 1)
			})
		})

		return Array.from(tagMap.entries()).map(([name, count]) => ({ name, count }))
	}

	/**
	 * Get blog statistics
	 */
	async getStats(): Promise<BlogPostStats> {
		const posts = await this.loadAllPosts()
		const now = new Date()
		const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
		const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000)
		const monthAgo = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000)

		const stats: BlogPostStats = {
			total: posts.length,
			published: posts.filter(p => p.status === 'published').length,
			draft: posts.filter(p => p.status === 'draft').length,
			archived: posts.filter(p => p.status === 'archived').length,
			featured: posts.filter(p => p.featured).length,
			categories: {},
			tags: {},
			authors: {},
			thisMonth: 0,
			thisWeek: 0,
			today: 0
		}

		// Calculate categories
		posts.forEach(post => {
			stats.categories[post.category] = (stats.categories[post.category] || 0) + 1
		})

		// Calculate tags
		posts.forEach(post => {
			post.tags.forEach(tag => {
				stats.tags[tag] = (stats.tags[tag] || 0) + 1
			})
		})

		// Calculate authors
		posts.forEach(post => {
			stats.authors[post.author] = (stats.authors[post.author] || 0) + 1
		})

		// Calculate time-based stats
		posts.forEach(post => {
			const postDate = post.publishedAt || post.createdAt

			if (postDate >= today) {
				stats.today++
			}
			if (postDate >= weekAgo) {
				stats.thisWeek++
			}
			if (postDate >= monthAgo) {
				stats.thisMonth++
			}
		})

		return stats
	}

	/**
	 * Search blog posts
	 */
	async search(query: string, options: BlogSearchOptions = {}): Promise<BlogPost[]> {
		const { fields = ['title', 'content', 'excerpt', 'tags'], fuzzy = true, limit = 10 } = options
		const posts = await this.loadAllPosts()
		const searchLower = query.toLowerCase()
		const results: BlogPost[] = []

		for (const post of posts) {
			let score = 0

			// Title search (highest weight)
			if (fields.includes('title') && post.title.toLowerCase().includes(searchLower)) {
				score += 10
			}

			// Content search (medium weight)
			if (fields.includes('content') && post.content.toLowerCase().includes(searchLower)) {
				score += 5
			}

			// Excerpt search (medium weight)
			if (fields.includes('excerpt') && post.excerpt.toLowerCase().includes(searchLower)) {
				score += 5
			}

			// Tags search (low weight)
			if (fields.includes('tags')) {
				post.tags.forEach(tag => {
					if (tag.toLowerCase().includes(searchLower)) {
						score += 3
					}
				})
			}

			// Category search (low weight)
			if (post.category.toLowerCase().includes(searchLower)) {
				score += 2
			}

			// Author search (low weight)
			if (post.author.toLowerCase().includes(searchLower)) {
				score += 1
			}

			if (score > 0) {
				results.push({ ...post, relevanceScore: score })
			}
		}

		// Sort by relevance score and limit results
		return results
			.sort((a, b) => (b as any).relevanceScore - (a as any).relevanceScore)
			.slice(0, limit)
	}

	/**
	 * Find related posts
	 */
	async findRelated(post: BlogPost, options: BlogRelatedPostsOptions = {}): Promise<BlogPost[]> {
		const { byCategory = true, byTags = true, byAuthor = false, limit = 5, minScore = 1 } = options
		const allPosts = await this.loadAllPosts()
		const relatedPosts: Array<{ post: BlogPost; score: number }> = []

		for (const candidatePost of allPosts) {
			// Skip the same post
			if (candidatePost.id === post.id) {
				continue
			}

			let score = 0

			// Score by category
			if (byCategory && candidatePost.category === post.category) {
				score += 3
			}

			// Score by tags
			if (byTags) {
				const commonTags = candidatePost.tags.filter(tag => post.tags.includes(tag))
				score += commonTags.length * 2
			}

			// Score by author
			if (byAuthor && candidatePost.author === post.author) {
				score += 1
			}

			if (score >= minScore) {
				relatedPosts.push({ post: candidatePost, score })
			}
		}

		// Sort by score and limit results
		return relatedPosts
			.sort((a, b) => b.score - a.score)
			.slice(0, limit)
			.map(item => item.post)
	}

	/**
	 * Private helper methods
	 */
	private ensureStorageDirectory(): void {
		if (!existsSync(this.storagePath)) {
			mkdirSync(this.storagePath, { recursive: true })
		}
	}

	private async loadAllPosts(): Promise<BlogPost[]> {
		const filePath = join(this.storagePath, 'posts.json')

		if (!existsSync(filePath)) {
			return []
		}

		try {
			const content = readFileSync(filePath, 'utf-8')
			const data = JSON.parse(content)
			return data.map((post: any) => ({
				...post,
				createdAt: new Date(post.createdAt),
				updatedAt: new Date(post.updatedAt),
				publishedAt: post.publishedAt ? new Date(post.publishedAt) : undefined
			}))
		} catch (error) {
			console.error('Error loading blog posts:', error)
			return []
		}
	}

	private async saveAllPosts(posts: BlogPost[]): Promise<void> {
		const filePath = join(this.storagePath, 'posts.json')
		const content = JSON.stringify(posts, null, 2)
		writeFileSync(filePath, content, 'utf-8')
	}
}