import { FAQRepository } from './repository.js'
import { FAQValidator } from './validator.js'
import type { FAQItem, CreateFAQRequest, UpdateFAQRequest } from '../../types/models.js'
import type {
	FAQModuleConfig,
	FAQFilters,
	FAQStats,
	FAQSearchOptions,
	FAQCategory,
	FAQTag
} from './types.js'

export class FAQService {
	constructor(
		private repository: FAQRepository,
		private validator: FAQValidator,
		private config: FAQModuleConfig
	) {}

	/**
	 * Get all FAQ items with filtering and pagination
	 */
	async getFAQItems(options: FAQFilters = {}) {
		return this.repository.findAll(options)
	}

	/**
	 * Get a single FAQ item by ID
	 */
	async getFAQItem(id: string): Promise<FAQItem | null> {
		return this.repository.findById(id)
	}

	/**
	 * Get a FAQ item by slug
	 */
	async getFAQBySlug(slug: string): Promise<FAQItem | null> {
		return this.repository.findBySlug(slug)
	}

	/**
	 * Create a new FAQ item
	 */
	async createFAQItem(faqData: CreateFAQRequest): Promise<FAQItem> {
		const validation = this.validator.validateCreate(faqData)
		if (!validation.isValid) {
			throw new Error(`Validation failed: ${validation.errors.join(', ')}`)
		}

		// Check for duplicate question
		const existingFAQs = await this.getFAQItems()
		if (this.validator.isDuplicateQuestion(faqData.question, existingFAQs.items)) {
			throw new Error(`FAQ item with question "${faqData.question}" already exists`)
		}

		// Get the highest order number for new FAQ item
		const highestOrderFAQ = existingFAQs.items.reduce((max, item) =>
			item.order > max.order ? item : max, { order: 0 } as FAQItem)

		const faqItem: FAQItem = {
			id: this.generateId(),
			question: this.validator.sanitizeHTML(faqData.question),
			answer: this.validator.sanitizeHTML(faqData.answer),
			category: faqData.category,
			tags: faqData.tags || [],
			active: faqData.active !== false,
			featured: faqData.featured || false,
			order: faqData.order || highestOrderFAQ.order + 1,
			views: 0,
			helpful: 0,
			unhelpful: 0,
			publishedAt: new Date(),
			updatedAt: new Date(),
			createdAt: new Date(),
			meta: {
				title: faqData.meta?.title,
				description: faqData.meta?.description,
				keywords: faqData.meta?.keywords,
				robots: faqData.meta?.robots
			}
		}

		return this.repository.create(faqItem)
	}

	/**
	 * Update an existing FAQ item
	 */
	async updateFAQItem(id: string, updateData: UpdateFAQRequest): Promise<FAQItem> {
		const existingItem = await this.getFAQItem(id)
		if (!existingItem) {
			throw new Error('FAQ item not found')
		}

		const validation = this.validator.validateUpdate(updateData)
		if (!validation.isValid) {
			throw new Error(`Validation failed: ${validation.errors.join(', ')}`)
		}

		// Check for question conflict if question is being updated
		if (updateData.question && updateData.question !== existingItem.question) {
			const existingFAQs = await this.getFAQItems()
			const otherFAQs = existingFAQs.items.filter(item => item.id !== id)
			if (this.validator.isDuplicateQuestion(updateData.question, otherFAQs)) {
				throw new Error(`FAQ item with question "${updateData.question}" already exists`)
			}
		}

		const updatedItem: Partial<FAQItem> = {
			...updateData,
			updatedAt: new Date()
		}

		// Sanitize HTML content if it's being updated
		if (updateData.question) {
			updatedItem.question = this.validator.sanitizeHTML(updateData.question)
		}
		if (updateData.answer) {
			updatedItem.answer = this.validator.sanitizeHTML(updateData.answer)
		}

		return this.repository.update(id, updatedItem)
	}

	/**
	 * Delete an FAQ item
	 */
	async deleteFAQItem(id: string, permanent: boolean = false): Promise<void> {
		if (permanent) {
			return this.repository.delete(id)
		} else {
			// Soft delete by deactivating
			const updateData: Partial<FAQItem> = {
				active: false,
				updatedAt: new Date()
			}
			await this.repository.update(id, updateData)
		}
	}

	/**
	 * Get FAQ categories
	 */
	async getCategories(): Promise<FAQCategory[]> {
		return this.repository.getCategories()
	}

	/**
	 * Get FAQ tags
	 */
	async getTags(): Promise<FAQTag[]> {
		return this.repository.getTags()
	}

	/**
	 * Get FAQ statistics
	 */
	async getStats(): Promise<FAQStats> {
		return this.repository.getStats()
	}

	/**
	 * Search FAQ items
	 */
	async search(query: string, options: FAQSearchOptions = {}) {
		return this.repository.search(query, options)
	}

	/**
	 * Get featured FAQ items
	 */
	async getFeaturedFAQItems(options: { limit?: number; category?: string } = {}) {
		return this.getFAQItems({
			...options,
			featured: true,
			active: true
		})
	}

	/**
	 * Get active FAQ items
	 */
	async getActiveFAQItems(options: { limit?: number; category?: string } = {}) {
		return this.getFAQItems({
			...options,
			active: true
		})
	}

	/**
	 * Get FAQ items by category
	 */
	async getFAQItemsByCategory(category: string, options: Omit<FAQFilters, 'category'> = {}) {
		return this.getFAQItems({ ...options, category })
	}

	/**
	 * Get FAQ items by tag
	 */
	async getFAQItemsByTag(tag: string, options: Omit<FAQFilters, 'tag'> = {}) {
		return this.getFAQItems({ ...options, tag })
	}

	/**
	 * Activate an FAQ item
	 */
	async activateFAQItem(id: string): Promise<FAQItem> {
		const item = await this.getFAQItem(id)
		if (!item) {
			throw new Error('FAQ item not found')
		}

		return this.repository.update(id, {
			active: true,
			updatedAt: new Date()
		})
	}

	/**
	 * Deactivate an FAQ item
	 */
	async deactivateFAQItem(id: string): Promise<FAQItem> {
		const item = await this.getFAQItem(id)
		if (!item) {
			throw new Error('FAQ item not found')
		}

		return this.repository.update(id, {
			active: false,
			updatedAt: new Date()
		})
	}

	/**
	 * Feature an FAQ item
	 */
	async featureFAQItem(id: string): Promise<FAQItem> {
		const item = await this.getFAQItem(id)
		if (!item) {
			throw new Error('FAQ item not found')
		}

		return this.repository.update(id, {
			featured: true,
			updatedAt: new Date()
		})
	}

	/**
	 * Unfeature an FAQ item
	 */
	async unfeatureFAQItem(id: string): Promise<FAQItem> {
		const item = await this.getFAQItem(id)
		if (!item) {
			throw new Error('FAQ item not found')
		}

		return this.repository.update(id, {
			featured: false,
			updatedAt: new Date()
		})
	}

	/**
	 * Reorder FAQ items
	 */
	async reorderFAQItems(faqIds: string[]): Promise<void> {
		const validation = this.validator.validateReorder(faqIds)
		if (!validation.isValid) {
			throw new Error(`Validation failed: ${validation.errors.join(', ')}`)
		}

		return this.repository.reorder(faqIds)
	}

	/**
	 * Mark FAQ item as helpful
	 */
	async markAsHelpful(id: string): Promise<void> {
		return this.repository.markAsHelpful(id)
	}

	/**
	 * Mark FAQ item as unhelpful
	 */
	async markAsUnhelpful(id: string): Promise<void> {
		return this.repository.markAsUnhelpful(id)
	}

	/**
	 * Increment view count
	 */
	async incrementViews(id: string): Promise<void> {
		return this.repository.incrementViews(id)
	}

	/**
	 * Get popular FAQ items
	 */
	async getPopularFAQItems(options: {
		limit?: number
		category?: string
		period?: 'week' | 'month' | 'all'
	} = {}): Promise<FAQItem[]> {
		const { limit = 10, category, period = 'all' } = options
		let faqItems: FAQItem[]

		if (category) {
			faqItems = (await this.getFAQItemsByCategory(category, { active: true, limit: 1000 })).items
		} else {
			faqItems = (await this.getActiveFAQItems({ limit: 1000 })).items
		}

		// Sort by helpful ratio and views
		return faqItems
			.map(item => {
				const helpfulRatio = item.helpful + item.unhelpful > 0
					? item.helpful / (item.helpful + item.unhelpful)
					: 0
				return {
					...item,
					popularityScore: helpfulRatio * 0.7 + (item.views / 100) * 0.3
				}
			})
			.sort((a, b) => (b as any).popularityScore - (a as any).popularityScore)
			.slice(0, limit)
	}

	/**
	 * Get related FAQ items
	 */
	async getRelatedFAQItems(faqId: string, options: {
		limit?: number
		byCategory?: boolean
		byTags?: boolean
	} = {}): Promise<FAQItem[]> {
		const item = await this.getFAQItem(faqId)
		if (!item) {
			throw new Error('FAQ item not found')
		}

		const limit = options.limit || 5
		let relatedItems: FAQItem[] = []

		if (options.byCategory && item.category) {
			// Get items from the same category
			const categoryItems = await this.getFAQItemsByCategory(item.category, {
				limit: limit + 1,
				active: true
			})
			relatedItems = categoryItems.items.filter(i => i.id !== faqId)
		} else if (options.byTags && item.tags.length > 0) {
			// Get items with similar tags
			const allItems = await this.getActiveFAQItems()
			const otherItems = allItems.items.filter(i => i.id !== faqId)

			// Calculate similarity based on tags
			const itemTags = new Set(item.tags)
			const itemsWithScore = otherItems.map(i => {
				const otherTags = new Set(i.tags)
				const intersection = new Set([...itemTags].filter(tag => otherTags.has(tag)))
				const similarity = intersection.size / Math.max(itemTags.size, otherTags.size, 1)
				return { item: i, similarity }
			})

			relatedItems = itemsWithScore
				.sort((a, b) => b.similarity - a.similarity)
				.slice(0, limit)
				.map(item => item.item)
		} else {
			// Get items with similar questions (simple text similarity)
			const allItems = await this.getActiveFAQItems()
			const otherItems = allItems.items.filter(i => i.id !== faqId)

			const itemsWithScore = otherItems.map(i => {
				const questionWords = item.question.toLowerCase().split(/\s+/)
				const otherWords = i.question.toLowerCase().split(/\s+/)
				const intersection = questionWords.filter(word => otherWords.includes(word))
				const similarity = intersection.length / Math.max(questionWords.length, otherWords.length, 1)
				return { item: i, similarity }
			})

			relatedItems = itemsWithScore
				.sort((a, b) => b.similarity - a.similarity)
				.slice(0, limit)
				.map(item => item.item)
		}

		return relatedItems
	}

	/**
	 * Get FAQ analytics (mock implementation)
	 */
	async getAnalytics() {
		// Mock analytics data for now
		return {
			totalQuestions: 50,
			activeQuestions: 45,
			totalViews: 12500,
			totalHelpful: 3200,
			totalUnhelpful: 180,
			helpfulnessRatio: 0.95,
			topCategories: [
				{ name: 'General', count: 15, views: 3200 },
				{ name: 'Technical', count: 12, views: 2800 },
				{ name: 'Billing', count: 8, views: 1500 },
				{ name: 'Account', count: 6, views: 1200 }
			],
			topTags: [
				{ name: 'getting-started', count: 8, views: 1800 },
				{ name: 'troubleshooting', count: 6, views: 1500 },
				{ name: 'billing', count: 5, views: 1200 },
				{ name: 'security', count: 4, views: 1000 }
			],
			monthlyViews: [
				{ month: 'Jan', views: 1200, helpful: 180, unhelpful: 12 },
				{ month: 'Feb', views: 1500, helpful: 220, unhelpful: 15 },
				{ month: 'Mar', views: 1800, helpful: 270, unhelpful: 18 }
			]
		}
	}

	/**
	 * Generate FAQ backup
	 */
	async generateBackup() {
		const items = await this.getFAQItems()
		const stats = await this.getStats()

		return {
			version: '1.0.0',
			createdAt: new Date(),
			items: items.items,
			settings: this.config,
			stats
		}
	}

	/**
	 * Restore FAQ from backup
	 */
	async restoreFromBackup(backup: any) {
		// Validate backup structure
		if (!backup.version || !backup.items || !backup.settings) {
			throw new Error('Invalid backup format')
		}

		// Restore FAQ items
		for (const itemData of backup.items) {
			const existingItem = await this.getFAQItem(itemData.id)
			if (existingItem) {
				await this.updateFAQItem(itemData.id, itemData)
			} else {
				await this.createFAQItem(itemData)
			}
		}

		return {
			message: `Successfully restored ${backup.items.length} FAQ items`,
			stats: await this.getStats()
		}
	}

	/**
	 * Generate FAQ page HTML
	 */
	async generateFAQPageHTML(options: {
		layout?: 'grid' | 'list' | 'accordion'
		showCategories?: boolean
		showTags?: boolean
		showStats?: boolean
		maxItems?: number
	} = {}): Promise<string> {
		const items = await this.getActiveFAQItems({ limit: options.maxItems || 50 })
		const layout = options.layout || 'accordion'
		const showCategories = options.showCategories !== false
		const showTags = options.showTags !== false
		const showStats = options.showStats !== false

		let html = `<div class="faq-page faq-page--${layout}">`

		if (showStats) {
			const stats = await this.getStats()
			html += `
				<div class="faq-page__stats">
					<div class="faq-page__stat">
						<span class="faq-page__stat-number">${stats.total}</span>
						<span class="faq-page__stat-label">Total Questions</span>
					</div>
					<div class="faq-page__stat">
						<span class="faq-page__stat-number">${stats.active}</span>
						<span class="faq-page__stat-label">Active</span>
					</div>
					<div class="faq-page__stat">
						<span class="faq-page__stat-number">${stats.featured}</span>
						<span class="faq-page__stat-label">Featured</span>
					</div>
				</div>
			`
		}

		if (showCategories) {
			const categories = await this.getCategories()
			html += `
				<div class="faq-page__categories">
					<h3>Categories</h3>
					<div class="faq-page__category-list">
						${categories.map(cat => `
							<a href="#" class="faq-page__category" data-category="${cat.name}">
								${cat.name} (${cat.count})
							</a>
						`).join('')}
					</div>
				</div>
			`
		}

		if (showTags) {
			const tags = await this.getTags()
			html += `
				<div class="faq-page__tags">
					<h3>Popular Tags</h3>
					<div class="faq-page__tag-list">
						${tags.slice(0, 20).map(tag => `
							<a href="#" class="faq-page__tag" data-tag="${tag.name}">
								${tag.name} (${tag.count})
							</a>
						`).join('')}
					</div>
				</div>
			`
		}

		html += `<div class="faq-page__items">`

		items.items.forEach(item => {
			html += `
				<div class="faq-item faq-item--${layout}" data-id="${item.id}">
					<div class="faq-item__question">
						<h3>${item.question}</h3>
						${item.category ? `<span class="faq-item__category">${item.category}</span>` : ''}
					</div>
					<div class="faq-item__answer">
						${item.answer}
					</div>
					${item.tags.length > 0 ? `
						<div class="faq-item__tags">
							${item.tags.map(tag => `
								<span class="faq-item__tag">${tag}</span>
							`).join('')}
						</div>
					` : ''}
					<div class="faq-item__meta">
						<span class="faq-item__views">${item.views} views</span>
						<span class="faq-item__helpful">${item.helpful} helpful</span>
						<button class="faq-item__helpful-btn" data-id="${item.id}">Helpful</button>
						<button class="faq-item__unhelpful-btn" data-id="${item.id}">Unhelpful</button>
					</div>
				</div>
			`
		})

		html += '</div></div>'

		return html
	}

	/**
	 * Generate FAQ widget HTML
	 */
	async generateFAQWidgetHTML(options: {
		layout?: 'list' | 'carousel'
		limit?: number
		category?: string
		showSearch?: boolean
	} = {}): Promise<string> {
		const layout = options.layout || 'list'
		const limit = options.limit || 5
		let items: FAQItem[]

		if (options.category) {
			items = (await this.getFAQItemsByCategory(options.category, {
				active: true,
				featured: true,
				limit
			})).items
		} else {
			items = (await this.getFeaturedFAQItems({ limit })).items
		}

		let html = `<div class="faq-widget faq-widget--${layout}">`

		if (options.showSearch) {
			html += `
				<div class="faq-widget__search">
					<input type="text" placeholder="Search FAQs..." class="faq-widget__search-input">
				</div>
			`
		}

		html += `<div class="faq-widget__items">`

		items.forEach(item => {
			html += `
				<div class="faq-widget__item" data-id="${item.id}">
					<div class="faq-widget__question">
						<h4>${item.question}</h4>
					</div>
					<div class="faq-widget__answer">
						${this.validator.generateExcerpt(item.answer, 100)}
					</div>
					<a href="#" class="faq-widget__read-more" data-id="${item.id}">Read more</a>
				</div>
			`
		})

		html += '</div></div>'

		return html
	}

	/**
	 * Export FAQ to JSON
	 */
	async exportToJSON(): Promise<string> {
		const items = await this.getFAQItems({ limit: 10000 })
		const stats = await this.getStats()

		return JSON.stringify({
			version: '1.0.0',
			exportedAt: new Date(),
			items: items.items,
			stats
		}, null, 2)
	}

	/**
	 * Import FAQ from JSON
	 */
	async importFromJSON(jsonData: string) {
		try {
			const data = JSON.parse(jsonData)

			if (!Array.isArray(data.items)) {
				throw new Error('Invalid JSON format: expected items array')
			}

			let imported = 0
			let failed = 0

			for (const itemData of data.items) {
				try {
					await this.createFAQItem(itemData)
					imported++
				} catch (error) {
					console.error(`Failed to import FAQ item:`, error)
					failed++
				}
			}

			return {
				imported,
				failed,
				total: data.items.length
			}
		} catch (error) {
			throw new Error('Invalid JSON format')
		}
	}

	/**
	 * Export FAQ to CSV
	 */
	async exportToCSV(): Promise<string> {
		const items = await this.getFAQItems({ limit: 10000 })

		const headers = [
			'id', 'question', 'answer', 'category', 'tags', 'active',
			'featured', 'views', 'helpful', 'unhelpful', 'publishedAt'
		]

		let csv = headers.join(',') + '\n'

		items.items.forEach(item => {
			const row = headers.map(header => {
				let value = item[header as keyof FAQItem]
				if (header === 'tags') {
					value = `"${(value as string[]).join(';')}"`
				} else if (typeof value === 'string') {
					value = `"${value.replace(/"/g, '""')}"`
				} else if (value instanceof Date) {
					value = `"${value.toISOString()}"`
				} else if (value === undefined || value === null) {
					value = '""'
				}
				return value
			})
			csv += row.join(',') + '\n'
		})

		return csv
	}

	/**
	 * Import FAQ from CSV
	 */
	async importFromCSV(csvData: string) {
		const lines = csvData.split('\n').filter(line => line.trim())
		const headers = lines[0].split(',').map(h => h.trim().replace(/"/g, ''))

		const results = { imported: 0, failed: 0, total: lines.length - 1 }

		for (let i = 1; i < lines.length; i++) {
			try {
				const values = lines[i].split(',').map(v => v.trim().replace(/"/g, ''))
				const itemData: any = {}

				headers.forEach((header, index) => {
					itemData[header] = values[index]
				})

				// Convert data types
				if (itemData.active) itemData.active = itemData.active === 'true'
				if (itemData.featured) itemData.featured = itemData.featured === 'true'
				if (itemData.views) itemData.views = parseInt(itemData.views)
				if (itemData.helpful) itemData.helpful = parseInt(itemData.helpful)
				if (itemData.unhelpful) itemData.unhelpful = parseInt(itemData.unhelpful)
				if (itemData.order) itemData.order = parseInt(itemData.order)

				// Parse tags as array
				if (itemData.tags) {
					itemData.tags = itemData.tags.split(';').map((t: string) => t.trim())
				}

				// Parse dates
				if (itemData.publishedAt) {
					itemData.publishedAt = new Date(itemData.publishedAt)
				}

				await this.createFAQItem(itemData)
				results.imported++
			} catch (error) {
				console.error(`Failed to import FAQ item at line ${i + 1}:`, error)
				results.failed++
			}
		}

		return results
	}

	/**
	 * Generate FAQ sitemap
	 */
	async generateSitemap(): Promise<string> {
		const items = await this.getActiveFAQItems({ limit: 10000 })

		const sitemapItems = items.items.map(item => {
			const slug = this.validator.generateSlug(item.question)
			return `
	<url>
		<loc>https://example.com/faq/${slug}</loc>
		<lastmod>${item.updatedAt.toISOString()}</lastmod>
		<changefreq>weekly</changefreq>
		<priority>0.7</priority>
	</url>`
		}).join('')

		return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
	<url>
		<loc>https://example.com/faq/</loc>
		<lastmod>${new Date().toISOString()}</lastmod>
		<changefreq>daily</changefreq>
		<priority>1.0</priority>
	</url>${sitemapItems}
</urlset>`
	}

	/**
	 * Helper methods
	 */
	private generateId(): string {
		return `faq_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
	}

	/**
	 * Generate summary text from answer
	 */
	generateSummary(answer: string, maxLength: number = 150): string {
		return this.validator.generateExcerpt(answer, maxLength)
	}

	/**
	 * Validate FAQ data for publishing
	 */
	validateForPublishing(faqData: Partial<FAQItem>): { isValid: boolean; errors: string[] } {
		const errors: string[] = []

		// Check required fields for publishing
		if (!faqData.question) errors.push('Question is required for publishing')
		if (!faqData.answer) errors.push('Answer is required for publishing')
		if (!faqData.category) errors.push('Category is required for publishing')

		return {
			isValid: errors.length === 0,
			errors
		}
	}
}