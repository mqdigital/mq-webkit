import { existsSync, mkdirSync, readFileSync, writeFileSync, unlinkSync, readdirSync, statSync } from 'node:fs'
import { join, dirname } from 'node:path'
import type { FAQItem } from '../../types/models.js'
import type {
	FAQFilters,
	FAQStats,
	FAQSearchOptions,
	FAQCategory,
	FAQTag
} from './types.js'

export class FAQRepository {
	private storagePath: string

	constructor(storagePath: string) {
		this.storagePath = storagePath
		this.ensureStorageDirectory()
	}

	/**
	 * Find all FAQ items with filtering and pagination
	 */
	async findAll(options: FAQFilters = {}): Promise<{
		items: FAQItem[]
		total: number
		page: number
		limit: number
		hasNext: boolean
	}> {
		const {
			page = 1,
			limit = 10,
			category,
			tag,
			featured,
			active,
			sortBy = 'order',
			sortOrder = 'asc',
			dateFrom,
			dateTo
		} = options

		let items = await this.loadAllFAQItems()

		// Apply filters
		if (category) {
			items = items.filter(item =>
				item.category?.toLowerCase() === category.toLowerCase()
			)
		}

		if (tag) {
			items = items.filter(item =>
				item.tags.some(itemTag => itemTag.toLowerCase() === tag.toLowerCase())
			)
		}

		if (featured !== undefined) {
			items = items.filter(item => item.featured === featured)
		}

		if (active !== undefined) {
			items = items.filter(item => item.active === active)
		}

		if (dateFrom) {
			items = items.filter(item => item.publishedAt >= dateFrom)
		}

		if (dateTo) {
			items = items.filter(item => item.publishedAt <= dateTo)
		}

		// Sort items
		items.sort((a, b) => {
			let aValue: any, bValue: any

			switch (sortBy) {
				case 'question':
					aValue = a.question.toLowerCase()
					bValue = b.question.toLowerCase()
					break
				case 'createdAt':
					aValue = a.createdAt.getTime()
					bValue = b.createdAt.getTime()
					break
				case 'updatedAt':
					aValue = a.updatedAt.getTime()
					bValue = b.updatedAt.getTime()
					break
				case 'order':
				default:
					aValue = a.order
					bValue = b.order
			}

			if (sortOrder === 'asc') {
				return aValue < bValue ? -1 : aValue > bValue ? 1 : 0
			} else {
				return aValue > bValue ? -1 : aValue < bValue ? 1 : 0
			}
		})

		// Apply pagination
		const total = items.length
		const startIndex = (page - 1) * limit
		const endIndex = startIndex + limit
		const paginatedItems = items.slice(startIndex, endIndex)

		return {
			items: paginatedItems,
			total,
			page,
			limit,
			hasNext: endIndex < total
		}
	}

	/**
	 * Find an FAQ item by ID
	 */
	async findById(id: string): Promise<FAQItem | null> {
		const items = await this.loadAllFAQItems()
		return items.find(item => item.id === id) || null
	}

	/**
	 * Find an FAQ item by slug
	 */
	async findBySlug(slug: string): Promise<FAQItem | null> {
		const items = await this.loadAllFAQItems()
		return items.find(item => this.generateSlug(item.question) === slug) || null
	}

	/**
	 * Create a new FAQ item
	 */
	async create(item: FAQItem): Promise<FAQItem> {
		const items = await this.loadAllFAQItems()

		// Check for duplicate question (by slug)
		const newSlug = this.generateSlug(item.question)
		if (items.some(existingItem => this.generateSlug(existingItem.question) === newSlug)) {
			throw new Error(`FAQ item with question "${item.question}" already exists`)
		}

		items.push(item)
		await this.saveAllFAQItems(items)

		return item
	}

	/**
	 * Update an existing FAQ item
	 */
	async update(id: string, updateData: Partial<FAQItem>): Promise<FAQItem> {
		const items = await this.loadAllFAQItems()
		const itemIndex = items.findIndex(item => item.id === id)

		if (itemIndex === -1) {
			throw new Error('FAQ item not found')
		}

		const existingItem = items[itemIndex]
		const updatedItem = {
			...existingItem,
			...updateData,
			updatedAt: new Date()
		}

		// Check for question conflict if question is being updated
		if (updateData.question && updateData.question !== existingItem.question) {
			const newSlug = this.generateSlug(updateData.question)
			const questionConflict = items.find(item =>
				item.id !== id && this.generateSlug(item.question) === newSlug
			)
			if (questionConflict) {
				throw new Error(`FAQ item with question "${updateData.question}" already exists`)
			}
		}

		items[itemIndex] = updatedItem
		await this.saveAllFAQItems(items)

		return updatedItem
	}

	/**
	 * Delete an FAQ item
	 */
	async delete(id: string): Promise<void> {
		const items = await this.loadAllFAQItems()
		const filteredItems = items.filter(item => item.id !== id)

		if (filteredItems.length === items.length) {
			throw new Error('FAQ item not found')
		}

		await this.saveAllFAQItems(filteredItems)
	}

	/**
	 * Get all categories
	 */
	async getCategories(): Promise<FAQCategory[]> {
		const items = await this.loadAllFAQItems()
		const categoryMap = new Map<string, number>()

		items.forEach(item => {
			if (item.category) {
				const count = categoryMap.get(item.category) || 0
				categoryMap.set(item.category, count + 1)
			}
		})

		return Array.from(categoryMap.entries()).map(([name, count]) => ({ name, count }))
	}

	/**
	 * Get all tags
	 */
	async getTags(): Promise<FAQTag[]> {
		const items = await this.loadAllFAQItems()
		const tagMap = new Map<string, number>()

		items.forEach(item => {
			item.tags.forEach(tag => {
				const count = tagMap.get(tag) || 0
				tagMap.set(tag, count + 1)
			})
		})

		return Array.from(tagMap.entries()).map(([name, count]) => ({ name, count }))
	}

	/**
	 * Get FAQ statistics
	 */
	async getStats(): Promise<FAQStats> {
		const items = await this.loadAllFAQItems()
		const now = new Date()
		const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
		const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000)
		const monthAgo = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000)

		const stats: FAQStats = {
			total: items.length,
			active: items.filter(item => item.active).length,
			inactive: items.filter(item => !item.active).length,
			featured: items.filter(item => item.featured).length,
			categories: {},
			tags: {},
			thisMonth: 0,
			thisWeek: 0,
			today: 0
		}

		// Calculate categories
		items.forEach(item => {
			if (item.category) {
				stats.categories[item.category] = (stats.categories[item.category] || 0) + 1
			}
		})

		// Calculate tags
		items.forEach(item => {
			item.tags.forEach(tag => {
				stats.tags[tag] = (stats.tags[tag] || 0) + 1
			})
		})

		// Calculate time-based stats
		items.forEach(item => {
			if (item.publishedAt >= today) {
				stats.today++
			}
			if (item.publishedAt >= weekAgo) {
				stats.thisWeek++
			}
			if (item.publishedAt >= monthAgo) {
				stats.thisMonth++
			}
		})

		return stats
	}

	/**
	 * Search FAQ items
	 */
	async search(query: string, options: FAQSearchOptions = {}): Promise<FAQItem[]> {
		const { fields = ['question', 'answer', 'category', 'tags'], fuzzy = true, limit = 10 } = options
		const items = await this.loadAllFAQItems()
		const searchLower = query.toLowerCase()
		const results: FAQItem[] = []

		for (const item of items) {
			let score = 0

			// Question search (highest weight)
			if (fields.includes('question') && item.question.toLowerCase().includes(searchLower)) {
				score += 10
			}

			// Answer search (high weight)
			if (fields.includes('answer') && item.answer.toLowerCase().includes(searchLower)) {
				score += 8
			}

			// Category search (medium weight)
			if (fields.includes('category') && item.category?.toLowerCase().includes(searchLower)) {
				score += 6
			}

			// Tags search (low weight)
			if (fields.includes('tags')) {
				item.tags.forEach(tag => {
					if (tag.toLowerCase().includes(searchLower)) {
						score += 4
					}
				})
			}

			if (score > 0) {
				results.push({ ...item, relevanceScore: score })
			}
		}

		// Sort by relevance score and limit results
		return results
			.sort((a, b) => (b as any).relevanceScore - (a as any).relevanceScore)
			.slice(0, limit)
	}

	/**
	 * Reorder FAQ items
	 */
	async reorder(faqIds: string[]): Promise<void> {
		const items = await this.loadAllFAQItems()

		faqIds.forEach((id, index) => {
			const item = items.find(i => i.id === id)
			if (item) {
				item.order = index + 1
				item.updatedAt = new Date()
			}
		})

		await this.saveAllFAQItems(items)
	}

	/**
	 * Mark item as helpful
	 */
	async markAsHelpful(id: string): Promise<void> {
		const items = await this.loadAllFAQItems()
		const item = items.find(i => i.id === id)

		if (!item) {
			throw new Error('FAQ item not found')
		}

		item.helpful++
		item.updatedAt = new Date()

		await this.saveAllFAQItems(items)
	}

	/**
	 * Mark item as unhelpful
	 */
	async markAsUnhelpful(id: string): Promise<void> {
		const items = await this.loadAllFAQItems()
		const item = items.find(i => i.id === id)

		if (!item) {
			throw new Error('FAQ item not found')
		}

		item.unhelpful++
		item.updatedAt = new Date()

		await this.saveAllFAQItems(items)
	}

	/**
	 * Increment view count
	 */
	async incrementViews(id: string): Promise<void> {
		const items = await this.loadAllFAQItems()
		const item = items.find(i => i.id === id)

		if (!item) {
			throw new Error('FAQ item not found')
		}

		item.views++
		item.updatedAt = new Date()

		await this.saveAllFAQItems(items)
	}

	/**
	 * Private helper methods
	 */
	private ensureStorageDirectory(): void {
		if (!existsSync(this.storagePath)) {
			mkdirSync(this.storagePath, { recursive: true })
		}
	}

	private async loadAllFAQItems(): Promise<FAQItem[]> {
		const filePath = join(this.storagePath, 'faq.json')

		if (!existsSync(filePath)) {
			return []
		}

		try {
			const content = readFileSync(filePath, 'utf-8')
			const data = JSON.parse(content)
			return data.map((item: any) => ({
				...item,
				createdAt: new Date(item.createdAt),
				updatedAt: new Date(item.updatedAt),
				publishedAt: new Date(item.publishedAt)
			}))
		} catch (error) {
			console.error('Error loading FAQ items:', error)
			return []
		}
	}

	private async saveAllFAQItems(items: FAQItem[]): Promise<void> {
		const filePath = join(this.storagePath, 'faq.json')
		const content = JSON.stringify(items, null, 2)
		writeFileSync(filePath, content, 'utf-8')
	}

	/**
	 * Generate slug from question
	 */
	private generateSlug(question: string): string {
		return question
			.toLowerCase()
			.replace(/[^a-z0-9\s-]/g, '')
			.replace(/\s+/g, '-')
			.replace(/-+/g, '-')
			.trim()
	}
}