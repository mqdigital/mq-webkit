import { TestimonialService } from './service.js'
import { TestimonialRepository } from './repository.js'
import { TestimonialValidator } from './validator.js'
import type { Testimonial, CreateTestimonialRequest, UpdateTestimonialRequest } from '../../types/models.js'
import type { TestimonialModuleConfig } from './types.js'

export class TestimonialModule {
	private service: TestimonialService
	private repository: TestimonialRepository
	private validator: TestimonialValidator
	private config: TestimonialModuleConfig

	constructor(config?: Partial<TestimonialModuleConfig>) {
		this.config = {
			storagePath: 'content/testimonials',
			imagePath: 'static/images/testimonials',
			maxContentLength: 500,
			maxRoleLength: 100,
			maxCompanyLength: 100,
			enableRatings: true,
			enableCategories: true,
			enableFeatured: true,
			enableVerification: true,
			enableVideo: false,
			...config
		}

		this.repository = new TestimonialRepository(this.config.storagePath)
		this.validator = new TestimonialValidator(this.config)
		this.service = new TestimonialService(this.repository, this.validator, this.config)
	}

	/**
	 * Get all testimonials with filtering and pagination
	 */
	async getTestimonials(options?: {
		page?: number
		limit?: number
		author?: string
		company?: string
		rating?: number
		featured?: boolean
		category?: string
		verified?: boolean
		sortBy?: 'publishedAt' | 'createdAt' | 'updatedAt' | 'author' | 'rating' | 'company'
		sortOrder?: 'asc' | 'desc'
		dateFrom?: Date
		dateTo?: Date
	}) {
		return this.service.getTestimonials(options)
	}

	/**
	 * Get a single testimonial by ID
	 */
	async getTestimonial(id: string) {
		return this.service.getTestimonial(id)
	}

	/**
	 * Create a new testimonial
	 */
	async createTestimonial(testimonialData: CreateTestimonialRequest) {
		return this.service.createTestimonial(testimonialData)
	}

	/**
	 * Update an existing testimonial
	 */
	async updateTestimonial(id: string, updateData: UpdateTestimonialRequest) {
		return this.service.updateTestimonial(id, updateData)
	}

	/**
	 * Delete a testimonial
	 */
	async deleteTestimonial(id: string, permanent: boolean = false) {
		return this.service.deleteTestimonial(id, permanent)
	}

	/**
	 * Get testimonial categories
	 */
	async getCategories() {
		return this.service.getCategories()
	}

	/**
	 * Get testimonial companies
	 */
	async getCompanies() {
		return this.service.getCompanies()
	}

	/**
	 * Get testimonial statistics
	 */
	async getStats() {
		return this.service.getStats()
	}

	/**
	 * Search testimonials
	 */
	async search(query: string, options?: {
		limit?: number
		fields?: ('author' | 'content' | 'company' | 'role' | 'category')[]
		fuzzy?: boolean
		threshold?: number
	}) {
		return this.service.search(query, options)
	}

	/**
	 * Get related testimonials
	 */
	async getRelatedTestimonials(testimonialId: string, options?: {
		limit?: number
		byCompany?: boolean
		byCategory?: boolean
		byRating?: boolean
		minScore?: number
	}) {
		return this.service.getRelatedTestimonials(testimonialId, options)
	}

	/**
	 * Get featured testimonials
	 */
	async getFeaturedTestimonials(options?: {
		limit?: number
		category?: string
		company?: string
	}) {
		return this.service.getFeaturedTestimonials(options)
	}

	/**
	 * Get recent testimonials
	 */
	async getRecentTestimonials(options?: {
		limit?: number
		days?: number
	}) {
		return this.service.getRecentTestimonials(options)
	}

	/**
	 * Get testimonials by company
	 */
	async getTestimonialsByCompany(company: string, options?: {
		page?: number
		limit?: number
		featured?: boolean
	}) {
		return this.service.getTestimonialsByCompany(company, options)
	}

	/**
	 * Get testimonials by rating
	 */
	async getTestimonialsByRating(rating: number, options?: {
		page?: number
		limit?: number
		featured?: boolean
	}) {
		return this.service.getTestimonialsByRating(rating, options)
	}

	/**
	 * Get testimonials by category
	 */
	async getTestimonialsByCategory(category: string, options?: {
		page?: number
		limit?: number
		featured?: boolean
	}) {
		return this.service.getTestimonialsByCategory(category, options)
	}

	/**
	 * Verify a testimonial
	 */
	async verifyTestimonial(id: string, verifiedBy: string, method: 'email' | 'linkedin' | 'manual' | 'third-party', evidence?: string[]) {
		return this.service.verifyTestimonial(id, verifiedBy, method, evidence)
	}

	/**
	 * Unverify a testimonial
	 */
	async unverifyTestimonial(id: string) {
		return this.service.unverifyTestimonial(id)
	}

	/**
	 * Feature a testimonial
	 */
	async featureTestimonial(id: string) {
		return this.service.featureTestimonial(id)
	}

	/**
	 * Unfeature a testimonial
	 */
	async unfeatureTestimonial(id: string) {
		return this.service.unfeatureTestimonial(id)
	}

	/**
	 * Archive a testimonial
	 */
	async archiveTestimonial(id: string) {
		return this.service.archiveTestimonial(id)
	}

	/**
	 * Validate testimonial data
	 */
	validate(testimonialData: Partial<Testimonial>) {
		return this.validator.validate(testimonialData)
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
	updateConfig(newConfig: Partial<TestimonialModuleConfig>) {
		this.config = { ...this.config, ...newConfig }
	}

	/**
	 * Get testimonials by source
	 */
	async getTestimonialsBySource(source: 'direct' | 'email' | 'form' | 'import' | 'api', options?: {
		page?: number
		limit?: number
	}) {
		return this.service.getTestimonialsBySource(source, options)
	}

	/**
	 * Get expired testimonials
	 */
	async getExpiredTestimonials() {
		return this.service.getExpiredTestimonials()
	}

	/**
	 * Get pending verification testimonials
	 */
	async getPendingVerificationTestimonials() {
		return this.service.getPendingVerificationTestimonials()
	}

	/**
	 * Get testimonial analytics
	 */
	async getAnalytics() {
		return this.service.getAnalytics()
	}

	/**
	 * Generate testimonial backup
	 */
	async generateBackup() {
		return this.service.generateBackup()
	}

	/**
	 * Restore testimonials from backup
	 */
	async restoreFromBackup(backup: any) {
		return this.service.restoreFromBackup(backup)
	}

	/**
	 * Import testimonials from CSV
	 */
	async importFromCSV(csvData: string) {
		return this.service.importFromCSV(csvData)
	}

	/**
	 * Export testimonials to CSV
	 */
	async exportToCSV() {
		return this.service.exportToCSV()
	}

	/**
	 * Send verification email
	 */
	async sendVerificationEmail(testimonialId: string, emailTemplate?: string) {
		return this.service.sendVerificationEmail(testimonialId, emailTemplate)
	}

	/**
	 * Generate testimonial widget HTML
	 */
	async generateWidgetHTML(options?: {
		limit?: number
		company?: string
		category?: string
		featured?: boolean
		layout?: 'grid' | 'carousel' | 'list'
		showRating?: boolean
		showCompany?: boolean
		showRole?: boolean
	}) {
		return this.service.generateWidgetHTML(options)
	}
}