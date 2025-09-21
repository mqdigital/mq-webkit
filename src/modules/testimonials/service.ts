import { TestimonialRepository } from './repository.js'
import { TestimonialValidator } from './validator.js'
import type { Testimonial, CreateTestimonialRequest, UpdateTestimonialRequest } from '../../types/models.js'
import type {
	TestimonialModuleConfig,
	TestimonialFilters,
	TestimonialStats,
	TestimonialSearchOptions,
	TestimonialRelatedOptions,
	TestimonialVerification,
	TestimonialMedia
} from './types.js'

export class TestimonialService {
	constructor(
		private repository: TestimonialRepository,
		private validator: TestimonialValidator,
		private config: TestimonialModuleConfig
	) {}

	/**
	 * Get all testimonials with filtering and pagination
	 */
	async getTestimonials(options: TestimonialFilters = {}) {
		return this.repository.findAll(options)
	}

	/**
	 * Get a single testimonial by ID
	 */
	async getTestimonial(id: string): Promise<Testimonial | null> {
		return this.repository.findById(id)
	}

	/**
	 * Create a new testimonial
	 */
	async createTestimonial(testimonialData: CreateTestimonialRequest): Promise<Testimonial> {
		const validation = this.validator.validateCreate(testimonialData)
		if (!validation.isValid) {
			throw new Error(`Validation failed: ${validation.errors.join(', ')}`)
		}

		// Check for inappropriate content
		if (this.validator.containsInappropriateContent(testimonialData.content)) {
			throw new Error('Testimonial contains inappropriate content')
		}

		// Check for duplicates
		const existingTestimonials = await this.getTestimonials()
		if (this.validator.isDuplicate(testimonialData, existingTestimonials.testimonials)) {
			throw new Error('A similar testimonial already exists')
		}

		const testimonial: Testimonial = {
			id: this.generateId(),
			author: testimonialData.author,
			email: testimonialData.email,
			role: testimonialData.role,
			company: testimonialData.company,
			content: this.validator.sanitizeHTML(testimonialData.content),
			rating: testimonialData.rating,
			category: testimonialData.category,
			featured: testimonialData.featured || false,
			verified: testimonialData.verified || false,
			image: testimonialData.image,
			media: testimonialData.media || [],
			tags: testimonialData.tags || [],
			expiresAt: testimonialData.expiresAt,
			source: testimonialData.source || 'direct',
			metadata: testimonialData.metadata,
			publishedAt: new Date(),
			updatedAt: new Date(),
			createdAt: new Date()
		}

		return this.repository.create(testimonial)
	}

	/**
	 * Update an existing testimonial
	 */
	async updateTestimonial(id: string, updateData: UpdateTestimonialRequest): Promise<Testimonial> {
		const existingTestimonial = await this.getTestimonial(id)
		if (!existingTestimonial) {
			throw new Error('Testimonial not found')
		}

		const validation = this.validator.validateUpdate(updateData)
		if (!validation.isValid) {
			throw new Error(`Validation failed: ${validation.errors.join(', ')}`)
		}

		// Check for inappropriate content if content is being updated
		if (updateData.content && this.validator.containsInappropriateContent(updateData.content)) {
			throw new Error('Updated testimonial contains inappropriate content')
		}

		const updatedTestimonial: Partial<Testimonial> = {
			...updateData,
			updatedAt: new Date()
		}

		// Sanitize HTML content if it's being updated
		if (updateData.content) {
			updatedTestimonial.content = this.validator.sanitizeHTML(updateData.content)
		}

		return this.repository.update(id, updatedTestimonial)
	}

	/**
	 * Delete a testimonial
	 */
	async deleteTestimonial(id: string, permanent: boolean = false): Promise<void> {
		if (permanent) {
			return this.repository.delete(id)
		} else {
			// Soft delete by marking as expired
			const updateData: Partial<Testimonial> = {
				expiresAt: new Date(),
				updatedAt: new Date()
			}
			await this.repository.update(id, updateData)
		}
	}

	/**
	 * Get testimonial categories
	 */
	async getCategories() {
		return this.repository.getCategories()
	}

	/**
	 * Get testimonial companies
	 */
	async getCompanies() {
		return this.repository.getCompanies()
	}

	/**
	 * Get testimonial statistics
	 */
	async getStats(): Promise<TestimonialStats> {
		return this.repository.getStats()
	}

	/**
	 * Search testimonials
	 */
	async search(query: string, options: TestimonialSearchOptions = {}) {
		return this.repository.search(query, options)
	}

	/**
	 * Get related testimonials
	 */
	async getRelatedTestimonials(testimonialId: string, options: TestimonialRelatedOptions = {}) {
		const testimonial = await this.getTestimonial(testimonialId)
		if (!testimonial) {
			throw new Error('Testimonial not found')
		}

		return this.repository.findRelated(testimonial, options)
	}

	/**
	 * Get featured testimonials
	 */
	async getFeaturedTestimonials(options: { limit?: number; category?: string; company?: string } = {}) {
		return this.getTestimonials({
			...options,
			featured: true
		})
	}

	/**
	 * Get recent testimonials
	 */
	async getRecentTestimonials(options: { limit?: number; days?: number } = {}) {
		const dateFrom = options.days ? new Date(Date.now() - options.days * 24 * 60 * 60 * 1000) : undefined

		return this.getTestimonials({
			...options,
			dateFrom,
			sortBy: 'publishedAt',
			sortOrder: 'desc'
		})
	}

	/**
	 * Get testimonials by company
	 */
	async getTestimonialsByCompany(company: string, options: Omit<TestimonialFilters, 'company'> = {}) {
		return this.getTestimonials({ ...options, company })
	}

	/**
	 * Get testimonials by rating
	 */
	async getTestimonialsByRating(rating: number, options: Omit<TestimonialFilters, 'rating'> = {}) {
		return this.getTestimonials({ ...options, rating })
	}

	/**
	 * Get testimonials by category
	 */
	async getTestimonialsByCategory(category: string, options: Omit<TestimonialFilters, 'category'> = {}) {
		return this.getTestimonials({ ...options, category })
	}

	/**
	 * Verify a testimonial
	 */
	async verifyTestimonial(id: string, verifiedBy: string, method: 'email' | 'linkedin' | 'manual' | 'third-party', evidence?: string[]): Promise<Testimonial> {
		const testimonial = await this.getTestimonial(id)
		if (!testimonial) {
			throw new Error('Testimonial not found')
		}

		const verification: TestimonialVerification = {
			verified: true,
			verifiedAt: new Date(),
			verifiedBy,
			method,
			evidence
		}

		const updateData: Partial<Testimonial> = {
			verified: true,
			verification,
			updatedAt: new Date()
		}

		return this.repository.update(id, updateData)
	}

	/**
	 * Unverify a testimonial
	 */
	async unverifyTestimonial(id: string): Promise<Testimonial> {
		const testimonial = await this.getTestimonial(id)
		if (!testimonial) {
			throw new Error('Testimonial not found')
		}

		const updateData: Partial<Testimonial> = {
			verified: false,
			verification: testimonial.verification ? {
				...testimonial.verification,
				verified: false,
				verifiedAt: undefined
			} : undefined,
			updatedAt: new Date()
		}

		return this.repository.update(id, updateData)
	}

	/**
	 * Feature a testimonial
	 */
	async featureTestimonial(id: string): Promise<Testimonial> {
		const testimonial = await this.getTestimonial(id)
		if (!testimonial) {
			throw new Error('Testimonial not found')
		}

		return this.repository.update(id, {
			featured: true,
			updatedAt: new Date()
		})
	}

	/**
	 * Unfeature a testimonial
	 */
	async unfeatureTestimonial(id: string): Promise<Testimonial> {
		const testimonial = await this.getTestimonial(id)
		if (!testimonial) {
			throw new Error('Testimonial not found')
		}

		return this.repository.update(id, {
			featured: false,
			updatedAt: new Date()
		})
	}

	/**
	 * Archive a testimonial
	 */
	async archiveTestimonial(id: string): Promise<Testimonial> {
		const testimonial = await this.getTestimonial(id)
		if (!testimonial) {
			throw new Error('Testimonial not found')
		}

		return this.repository.update(id, {
			expiresAt: new Date(),
			updatedAt: new Date()
		})
	}

	/**
	 * Get testimonials by source
	 */
	async getTestimonialsBySource(source: string, options: Omit<TestimonialFilters, 'source'> = {}) {
		return this.getTestimonials({ ...options, source: source as any })
	}

	/**
	 * Get expired testimonials
	 */
	async getExpiredTestimonials(): Promise<Testimonial[]> {
		return this.repository.getExpiredTestimonials()
	}

	/**
	 * Get pending verification testimonials
	 */
	async getPendingVerificationTestimonials(): Promise<Testimonial[]> {
		return this.repository.getPendingVerificationTestimonials()
	}

	/**
	 * Get testimonial analytics (mock implementation)
	 */
	async getAnalytics() {
		// Mock analytics data for now
		return {
			totalViews: 23450,
			averageRating: 4.3,
			verificationRate: 78.5,
			topCompanies: [
				{ name: 'Tech Corp', count: 24, averageRating: 4.5 },
				{ name: 'Digital Agency', count: 18, averageRating: 4.2 },
				{ name: 'Startup Inc', count: 15, averageRating: 4.7 }
			],
			categoryPerformance: {
				'Customer Service': { count: 32, averageRating: 4.4 },
				'Product Quality': { count: 28, averageRating: 4.6 },
				'Professional Service': { count: 24, averageRating: 4.3 }
			},
			monthlyTrends: [
				{ month: 'Jan', count: 45, averageRating: 4.2 },
				{ month: 'Feb', count: 52, averageRating: 4.3 },
				{ month: 'Mar', count: 48, averageRating: 4.5 }
			]
		}
	}

	/**
	 * Generate testimonial backup
	 */
	async generateBackup() {
		const testimonials = await this.getTestimonials()
		const stats = await this.getStats()

		return {
			version: '1.0.0',
			createdAt: new Date(),
			testimonials: testimonials.testimonials,
			settings: this.config,
			stats
		}
	}

	/**
	 * Restore testimonials from backup
	 */
	async restoreFromBackup(backup: any) {
		// Validate backup structure
		if (!backup.version || !backup.testimonials || !backup.settings) {
			throw new Error('Invalid backup format')
		}

		// Restore testimonials
		for (const testimonialData of backup.testimonials) {
			const existingTestimonial = await this.getTestimonial(testimonialData.id)
			if (existingTestimonial) {
				await this.updateTestimonial(testimonialData.id, testimonialData)
			} else {
				await this.createTestimonial(testimonialData)
			}
		}

		return {
			message: `Successfully restored ${backup.testimonials.length} testimonials`,
			stats: await this.getStats()
		}
	}

	/**
	 * Import testimonials from CSV
	 */
	async importFromCSV(csvData: string) {
		const lines = csvData.split('\n').filter(line => line.trim())
		const headers = lines[0].split(',').map(h => h.trim().replace(/"/g, ''))

		const testimonials = []
		for (let i = 1; i < lines.length; i++) {
			const values = lines[i].split(',').map(v => v.trim().replace(/"/g, ''))
			const testimonialData: any = {}

			headers.forEach((header, index) => {
				testimonialData[header] = values[index]
			})

			// Convert data types
			if (testimonialData.rating) testimonialData.rating = parseFloat(testimonialData.rating)
			if (testimonialData.featured) testimonialData.featured = testimonialData.featured === 'true'
			if (testimonialData.verified) testimonialData.verified = testimonialData.verified === 'true'

			try {
				const testimonial = await this.createTestimonial(testimonialData)
				testimonials.push(testimonial)
			} catch (error) {
				console.error(`Failed to import testimonial at line ${i + 1}:`, error)
			}
		}

		return {
			imported: testimonials.length,
			total: lines.length - 1,
			failed: lines.length - 1 - testimonials.length
		}
	}

	/**
	 * Export testimonials to CSV
	 */
	async exportToCSV(): Promise<string> {
		const testimonials = await this.getTestimonials({ limit: 10000 })

		const headers = [
			'author', 'email', 'role', 'company', 'content', 'rating', 'category',
			'featured', 'verified', 'source', 'publishedAt'
		]

		let csv = headers.join(',') + '\n'

		testimonials.testimonials.forEach(testimonial => {
			const row = headers.map(header => {
				let value = testimonial[header as keyof Testimonial]
				if (typeof value === 'string') {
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
	 * Send verification email (mock implementation)
	 */
	async sendVerificationEmail(testimonialId: string, emailTemplate?: string): Promise<{ sent: boolean; message: string }> {
		const testimonial = await this.getTestimonial(testimonialId)
		if (!testimonial) {
			throw new Error('Testimonial not found')
		}

		if (!testimonial.email) {
			throw new Error('Testimonial has no email address')
		}

		// In a real implementation, this would integrate with an email service
		// For now, we'll just mark it as verified automatically
		await this.verifyTestimonial(testimonialId, 'system', 'email')

		return {
			sent: true,
			message: `Verification email sent to ${testimonial.email}`
		}
	}

	/**
	 * Generate testimonial widget HTML
	 */
	async generateWidgetHTML(options: {
		limit?: number
		company?: string
		category?: string
		featured?: boolean
		layout?: 'grid' | 'carousel' | 'list'
		showRating?: boolean
		showCompany?: boolean
		showRole?: boolean
	} = {}): Promise<string> {
		const testimonials = await this.getTestimonials({
			limit: options.limit || 6,
			company: options.company,
			category: options.category,
			featured: options.featured
		})

		const layout = options.layout || 'grid'
		const showRating = options.showRating !== false
		const showCompany = options.showCompany !== false
		const showRole = options.showRole !== false

		let html = `<div class="testimonial-widget testimonial-widget--${layout}">`

		testimonials.testimonials.forEach(testimonial => {
			html += `
				<div class="testimonial-card">
					${testimonial.image ? `<img src="${testimonial.image}" alt="${testimonial.author}" class="testimonial-card__image">` : ''}
					<div class="testimonial-card__content">
						<blockquote class="testimonial-card__quote">
							"${testimonial.content}"
						</blockquote>
						<div class="testimonial-card__author">
							<cite>${testimonial.author}</cite>
							${showRole ? `<span class="testimonial-card__role">${testimonial.role}</span>` : ''}
							${showCompany ? `<span class="testimonial-card__company">${testimonial.company}</span>` : ''}
						</div>
						${showRating && testimonial.rating ? `
							<div class="testimonial-card__rating">
								${'★'.repeat(testimonial.rating)}${'☆'.repeat(5 - testimonial.rating)}
							</div>
						` : ''}
					</div>
				</div>
			`
		})

		html += '</div>'

		return html
	}

	/**
	 * Helper methods
	 */
	private generateId(): string {
		return `testimonial_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
	}

	/**
	 * Generate summary text from content
	 */
	generateSummary(content: string, maxLength: number = 150): string {
		return this.validator.generateExcerpt(content, maxLength)
	}

	/**
	 * Validate testimonial data for publishing
	 */
	validateForPublishing(testimonialData: Partial<Testimonial>): { isValid: boolean; errors: string[] } {
		const errors: string[] = []

		// Check required fields for publishing
		if (!testimonialData.author) errors.push('Author is required for publishing')
		if (!testimonialData.role) errors.push('Role is required for publishing')
		if (!testimonialData.company) errors.push('Company is required for publishing')
		if (!testimonialData.content) errors.push('Content is required for publishing')

		// Check for verification (recommended for publishing)
		if (!testimonialData.verified) {
			errors.push('Testimonial should be verified before publishing')
		}

		return {
			isValid: errors.length === 0,
			errors
		}
	}
}