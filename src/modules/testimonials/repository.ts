import { existsSync, mkdirSync, readFileSync, writeFileSync, unlinkSync, readdirSync, statSync } from 'node:fs'
import { join, dirname } from 'node:path'
import type { Testimonial, CreateTestimonialRequest, UpdateTestimonialRequest } from '../../types/models.js'
import type {
	TestimonialFilters,
	TestimonialStats,
	TestimonialSearchOptions,
	TestimonialRelatedOptions
} from './types.js'

export class TestimonialRepository {
	private storagePath: string

	constructor(storagePath: string) {
		this.storagePath = storagePath
		this.ensureStorageDirectory()
	}

	/**
	 * Find all testimonials with filtering and pagination
	 */
	async findAll(options: TestimonialFilters = {}): Promise<{
		testimonials: Testimonial[]
		total: number
		page: number
		limit: number
		hasNext: boolean
	}> {
		const {
			page = 1,
			limit = 10,
			author,
			company,
			rating,
			featured,
			category,
			verified,
			sortBy = 'publishedAt',
			sortOrder = 'desc',
			dateFrom,
			dateTo
		} = options

		let testimonials = await this.loadAllTestimonials()

		// Apply filters
		if (author) {
			testimonials = testimonials.filter(testimonial =>
				testimonial.author.toLowerCase().includes(author.toLowerCase())
			)
		}

		if (company) {
			testimonials = testimonials.filter(testimonial =>
				testimonial.company.toLowerCase().includes(company.toLowerCase())
			)
		}

		if (rating !== undefined) {
			testimonials = testimonials.filter(testimonial => testimonial.rating === rating)
		}

		if (featured !== undefined) {
			testimonials = testimonials.filter(testimonial => testimonial.featured === featured)
		}

		if (category) {
			testimonials = testimonials.filter(testimonial =>
				testimonial.category?.toLowerCase() === category.toLowerCase()
			)
		}

		if (verified !== undefined) {
			testimonials = testimonials.filter(testimonial => testimonial.verified === verified)
		}

		if (dateFrom) {
			testimonials = testimonials.filter(testimonial => testimonial.publishedAt >= dateFrom)
		}

		if (dateTo) {
			testimonials = testimonials.filter(testimonial => testimonial.publishedAt <= dateTo)
		}

		// Sort testimonials
		testimonials.sort((a, b) => {
			let aValue: any, bValue: any

			switch (sortBy) {
				case 'author':
					aValue = a.author.toLowerCase()
					bValue = b.author.toLowerCase()
					break
				case 'company':
					aValue = a.company.toLowerCase()
					bValue = b.company.toLowerCase()
					break
				case 'rating':
					aValue = a.rating || 0
					bValue = b.rating || 0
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
					aValue = a.publishedAt.getTime()
					bValue = b.publishedAt.getTime()
			}

			if (sortOrder === 'asc') {
				return aValue < bValue ? -1 : aValue > bValue ? 1 : 0
			} else {
				return aValue > bValue ? -1 : aValue < bValue ? 1 : 0
			}
		})

		// Apply pagination
		const total = testimonials.length
		const startIndex = (page - 1) * limit
		const endIndex = startIndex + limit
		const paginatedTestimonials = testimonials.slice(startIndex, endIndex)

		return {
			testimonials: paginatedTestimonials,
			total,
			page,
			limit,
			hasNext: endIndex < total
		}
	}

	/**
	 * Find a testimonial by ID
	 */
	async findById(id: string): Promise<Testimonial | null> {
		const testimonials = await this.loadAllTestimonials()
		return testimonials.find(testimonial => testimonial.id === id) || null
	}

	/**
	 * Create a new testimonial
	 */
	async create(testimonial: Testimonial): Promise<Testimonial> {
		const testimonials = await this.loadAllTestimonials()
		testimonials.push(testimonial)
		await this.saveAllTestimonials(testimonials)
		return testimonial
	}

	/**
	 * Update an existing testimonial
	 */
	async update(id: string, updateData: Partial<UpdateTestimonialRequest>): Promise<Testimonial> {
		const testimonials = await this.loadAllTestimonials()
		const testimonialIndex = testimonials.findIndex(testimonial => testimonial.id === id)

		if (testimonialIndex === -1) {
			throw new Error('Testimonial not found')
		}

		const existingTestimonial = testimonials[testimonialIndex]
		const updatedTestimonial = {
			...existingTestimonial,
			...updateData,
			updatedAt: new Date()
		}

		testimonials[testimonialIndex] = updatedTestimonial
		await this.saveAllTestimonials(testimonials)

		return updatedTestimonial
	}

	/**
	 * Delete a testimonial
	 */
	async delete(id: string): Promise<void> {
		const testimonials = await this.loadAllTestimonials()
		const filteredTestimonials = testimonials.filter(testimonial => testimonial.id !== id)

		if (filteredTestimonials.length === testimonials.length) {
			throw new Error('Testimonial not found')
		}

		await this.saveAllTestimonials(filteredTestimonials)
	}

	/**
	 * Get all categories
	 */
	async getCategories(): Promise<Array<{ name: string; count: number }>> {
		const testimonials = await this.loadAllTestimonials()
		const categoryMap = new Map<string, number>()

		testimonials.forEach(testimonial => {
			if (testimonial.category) {
				const count = categoryMap.get(testimonial.category) || 0
				categoryMap.set(testimonial.category, count + 1)
			}
		})

		return Array.from(categoryMap.entries()).map(([name, count]) => ({ name, count }))
	}

	/**
	 * Get all companies
	 */
	async getCompanies(): Promise<Array<{ name: string; count: number }>> {
		const testimonials = await this.loadAllTestimonials()
		const companyMap = new Map<string, number>()

		testimonials.forEach(testimonial => {
			const count = companyMap.get(testimonial.company) || 0
			companyMap.set(testimonial.company, count + 1)
		})

		return Array.from(companyMap.entries()).map(([name, count]) => ({ name, count }))
	}

	/**
	 * Get testimonial statistics
	 */
	async getStats(): Promise<TestimonialStats> {
		const testimonials = await this.loadAllTestimonials()
		const now = new Date()
		const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
		const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000)
		const monthAgo = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000)

		const stats: TestimonialStats = {
			total: testimonials.length,
			featured: testimonials.filter(t => t.featured).length,
			verified: testimonials.filter(t => t.verified).length,
			averageRating: 0,
			categories: {},
			companies: {},
			thisMonth: 0,
			thisWeek: 0,
			today: 0,
			ratingDistribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }
		}

		// Calculate average rating and distribution
		let totalRating = 0
		let ratedCount = 0
		testimonials.forEach(testimonial => {
			if (testimonial.rating) {
				totalRating += testimonial.rating
				ratedCount++
				stats.ratingDistribution[testimonial.rating]++
			}
		})
		stats.averageRating = ratedCount > 0 ? Math.round((totalRating / ratedCount) * 10) / 10 : 0

		// Calculate categories
		testimonials.forEach(testimonial => {
			if (testimonial.category) {
				stats.categories[testimonial.category] = (stats.categories[testimonial.category] || 0) + 1
			}
		})

		// Calculate companies
		testimonials.forEach(testimonial => {
			stats.companies[testimonial.company] = (stats.companies[testimonial.company] || 0) + 1
		})

		// Calculate time-based stats
		testimonials.forEach(testimonial => {
			if (testimonial.publishedAt >= today) {
				stats.today++
			}
			if (testimonial.publishedAt >= weekAgo) {
				stats.thisWeek++
			}
			if (testimonial.publishedAt >= monthAgo) {
				stats.thisMonth++
			}
		})

		return stats
	}

	/**
	 * Search testimonials
	 */
	async search(query: string, options: TestimonialSearchOptions = {}): Promise<Testimonial[]> {
		const { fields = ['author', 'content', 'company', 'role', 'category'], fuzzy = true, limit = 10 } = options
		const testimonials = await this.loadAllTestimonials()
		const searchLower = query.toLowerCase()
		const results: Testimonial[] = []

		for (const testimonial of testimonials) {
			let score = 0

			// Author search (high weight)
			if (fields.includes('author') && testimonial.author.toLowerCase().includes(searchLower)) {
				score += 10
			}

			// Content search (medium weight)
			if (fields.includes('content') && testimonial.content.toLowerCase().includes(searchLower)) {
				score += 8
			}

			// Company search (medium weight)
			if (fields.includes('company') && testimonial.company.toLowerCase().includes(searchLower)) {
				score += 6
			}

			// Role search (low weight)
			if (fields.includes('role') && testimonial.role.toLowerCase().includes(searchLower)) {
				score += 4
			}

			// Category search (low weight)
			if (fields.includes('category') && testimonial.category?.toLowerCase().includes(searchLower)) {
				score += 2
			}

			if (score > 0) {
				results.push({ ...testimonial, relevanceScore: score })
			}
		}

		// Sort by relevance score and limit results
		return results
			.sort((a, b) => (b as any).relevanceScore - (a as any).relevanceScore)
			.slice(0, limit)
	}

	/**
	 * Find related testimonials
	 */
	async findRelated(testimonial: Testimonial, options: TestimonialRelatedOptions = {}): Promise<Testimonial[]> {
		const { byCompany = true, byCategory = true, byRating = false, limit = 5, minScore = 1 } = options
		const allTestimonials = await this.loadAllTestimonials()
		const relatedTestimonials: Array<{ testimonial: Testimonial; score: number }> = []

		for (const candidateTestimonial of allTestimonials) {
			// Skip the same testimonial
			if (candidateTestimonial.id === testimonial.id) {
				continue
			}

			let score = 0

			// Score by company
			if (byCompany && candidateTestimonial.company === testimonial.company) {
				score += 3
			}

			// Score by category
			if (byCategory && candidateTestimonial.category === testimonial.category) {
				score += 2
			}

			// Score by rating (close ratings get higher scores)
			if (byRating && testimonial.rating && candidateTestimonial.rating) {
				const ratingDiff = Math.abs(testimonial.rating - candidateTestimonial.rating)
				if (ratingDiff === 0) {
					score += 2
				} else if (ratingDiff === 1) {
					score += 1
				}
			}

			if (score >= minScore) {
				relatedTestimonials.push({ testimonial: candidateTestimonial, score })
			}
		}

		// Sort by score and limit results
		return relatedTestimonials
			.sort((a, b) => b.score - a.score)
			.slice(0, limit)
			.map(item => item.testimonial)
	}

	/**
	 * Get expired testimonials
	 */
	async getExpiredTestimonials(): Promise<Testimonial[]> {
		const testimonials = await this.loadAllTestimonials()
		const now = new Date()

		return testimonials.filter(testimonial =>
			testimonial.expiresAt && testimonial.expiresAt <= now
		)
	}

	/**
	 * Get pending verification testimonials
	 */
	async getPendingVerificationTestimonials(): Promise<Testimonial[]> {
		const testimonials = await this.loadAllTestimonials()

		return testimonials.filter(testimonial =>
			!testimonial.verified && testimonial.verification?.method !== 'manual'
		)
	}

	/**
	 * Get testimonials by source
	 */
	async getTestimonialsBySource(source: string): Promise<Testimonial[]> {
		const testimonials = await this.loadAllTestimonials()

		return testimonials.filter(testimonial => testimonial.source === source)
	}

	/**
	 * Private helper methods
	 */
	private ensureStorageDirectory(): void {
		if (!existsSync(this.storagePath)) {
			mkdirSync(this.storagePath, { recursive: true })
		}
	}

	private async loadAllTestimonials(): Promise<Testimonial[]> {
		const filePath = join(this.storagePath, 'testimonials.json')

		if (!existsSync(filePath)) {
			return []
		}

		try {
			const content = readFileSync(filePath, 'utf-8')
			const data = JSON.parse(content)
			return data.map((testimonial: any) => ({
				...testimonial,
				createdAt: new Date(testimonial.createdAt),
				updatedAt: new Date(testimonial.updatedAt),
				publishedAt: new Date(testimonial.publishedAt),
				expiresAt: testimonial.expiresAt ? new Date(testimonial.expiresAt) : undefined,
				verification: testimonial.verification ? {
					...testimonial.verification,
					verifiedAt: testimonial.verification.verifiedAt ? new Date(testimonial.verification.verifiedAt) : undefined
				} : undefined
			}))
		} catch (error) {
			console.error('Error loading testimonials:', error)
			return []
		}
	}

	private async saveAllTestimonials(testimonials: Testimonial[]): Promise<void> {
		const filePath = join(this.storagePath, 'testimonials.json')
		const content = JSON.stringify(testimonials, null, 2)
		writeFileSync(filePath, content, 'utf-8')
	}
}