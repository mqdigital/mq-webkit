import { FAQService } from './service.js'
import { FAQRepository } from './repository.js'
import { FAQValidator } from './validator.js'
import type { FAQItem, CreateFAQRequest, UpdateFAQRequest } from '../../types/models.js'
import type { FAQModuleConfig } from './types.js'

export class FAQModule {
	private service: FAQService
	private repository: FAQRepository
	private validator: FAQValidator
	private config: FAQModuleConfig

	constructor(config?: Partial<FAQModuleConfig>) {
		this.config = {
			storagePath: 'content/faq',
			maxQuestionLength: 200,
			maxAnswerLength: 2000,
			enableCategories: true,
			enableTags: true,
			enableSearch: true,
			enableOrdering: true,
			enableActiveToggle: true,
			maxCategories: 20,
			maxTags: 50,
			...config
		}

		this.repository = new FAQRepository(this.config.storagePath)
		this.validator = new FAQValidator(this.config)
		this.service = new FAQService(this.repository, this.validator, this.config)
	}

	/**
	 * Get all FAQ items with filtering and pagination
	 */
	async getFAQItems(options?: {
		page?: number
		limit?: number
		category?: string
		tag?: string
		active?: boolean
		featured?: boolean
		sortBy?: 'order' | 'question' | 'createdAt' | 'updatedAt'
		sortOrder?: 'asc' | 'desc'
		dateFrom?: Date
		dateTo?: Date
	}) {
		return this.service.getFAQItems(options)
	}

	/**
	 * Get a single FAQ item by ID
	 */
	async getFAQItem(id: string) {
		return this.service.getFAQItem(id)
	}

	/**
	 * Create a new FAQ item
	 */
	async createFAQItem(faqData: CreateFAQRequest) {
		return this.service.createFAQItem(faqData)
	}

	/**
	 * Update an existing FAQ item
	 */
	async updateFAQItem(id: string, updateData: UpdateFAQRequest) {
		return this.service.updateFAQItem(id, updateData)
	}

	/**
	 * Delete an FAQ item
	 */
	async deleteFAQItem(id: string, permanent: boolean = false) {
		return this.service.deleteFAQItem(id, permanent)
	}

	/**
	 * Get FAQ categories
	 */
	async getCategories() {
		return this.service.getCategories()
	}

	/**
	 * Get FAQ tags
	 */
	async getTags() {
		return this.service.getTags()
	}

	/**
	 * Get FAQ statistics
	 */
	async getStats() {
		return this.service.getStats()
	}

	/**
	 * Search FAQ items
	 */
	async search(query: string, options?: {
		limit?: number
		fields?: ('question' | 'answer' | 'category' | 'tags')[]
		fuzzy?: boolean
		threshold?: number
	}) {
		return this.service.search(query, options)
	}

	/**
	 * Get featured FAQ items
	 */
	async getFeaturedFAQItems(options?: {
		limit?: number
		category?: string
	}) {
		return this.service.getFeaturedFAQItems(options)
	}

	/**
	 * Get active FAQ items
	 */
	async getActiveFAQItems(options?: {
		limit?: number
		category?: string
	}) {
		return this.service.getActiveFAQItems(options)
	}

	/**
	 * Get FAQ items by category
	 */
	async getFAQItemsByCategory(category: string, options?: {
		page?: number
		limit?: number
		active?: boolean
	}) {
		return this.service.getFAQItemsByCategory(category, options)
	}

	/**
	 * Get FAQ items by tag
	 */
	async getFAQItemsByTag(tag: string, options?: {
		page?: number
		limit?: number
		active?: boolean
	}) {
		return this.service.getFAQItemsByTag(tag, options)
	}

	/**
	 * Activate an FAQ item
	 */
	async activateFAQItem(id: string) {
		return this.service.activateFAQItem(id)
	}

	/**
	 * Deactivate an FAQ item
	 */
	async deactivateFAQItem(id: string) {
		return this.service.deactivateFAQItem(id)
	}

	/**
	 * Feature an FAQ item
	 */
	async featureFAQItem(id: string) {
		return this.service.featureFAQItem(id)
	}

	/**
	 * Unfeature an FAQ item
	 */
	async unfeatureFAQItem(id: string) {
		return this.service.unfeatureFAQItem(id)
	}

	/**
	 * Reorder FAQ items
	 */
	async reorderFAQItems(faqIds: string[]) {
		return this.service.reorderFAQItems(faqIds)
	}

	/**
	 * Mark FAQ item as helpful
	 */
	async markAsHelpful(id: string) {
		return this.service.markAsHelpful(id)
	}

	/**
	 * Mark FAQ item as unhelpful
	 */
	async markAsUnhelpful(id: string) {
		return this.service.markAsUnhelpful(id)
	}

	/**
	 * Increment view count
	 */
	async incrementViews(id: string) {
		return this.service.incrementViews(id)
	}

	/**
	 * Get popular FAQ items
	 */
	async getPopularFAQItems(options?: {
		limit?: number
		category?: string
		period?: 'week' | 'month' | 'all'
	}) {
		return this.service.getPopularFAQItems(options)
	}

	/**
	 * Get related FAQ items
	 */
	async getRelatedFAQItems(faqId: string, options?: {
		limit?: number
		byCategory?: boolean
		byTags?: boolean
	}) {
		return this.service.getRelatedFAQItems(faqId, options)
	}

	/**
	 * Validate FAQ data
	 */
	validate(faqData: Partial<FAQItem>) {
		return this.validator.validate(faqData)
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
	updateConfig(newConfig: Partial<FAQModuleConfig>) {
		this.config = { ...this.config, ...newConfig }
	}

	/**
	 * Get FAQ analytics
	 */
	async getAnalytics() {
		return this.service.getAnalytics()
	}

	/**
	 * Generate FAQ backup
	 */
	async generateBackup() {
		return this.service.generateBackup()
	}

	/**
	 * Restore FAQ from backup
	 */
	async restoreFromBackup(backup: any) {
		return this.service.restoreFromBackup(backup)
	}

	/**
	 * Generate FAQ page HTML
	 */
	async generateFAQPageHTML(options?: {
		layout?: 'grid' | 'list' | 'accordion'
		showCategories?: boolean
		showTags?: boolean
		showStats?: boolean
		maxItems?: number
	}) {
		return this.service.generateFAQPageHTML(options)
	}

	/**
	 * Generate FAQ widget HTML
	 */
	async generateFAQWidgetHTML(options?: {
		layout?: 'list' | 'carousel'
		limit?: number
		category?: string
		showSearch?: boolean
	}) {
		return this.service.generateFAQWidgetHTML(options)
	}

	/**
	 * Export FAQ to JSON
	 */
	async exportToJSON() {
		return this.service.exportToJSON()
	}

	/**
	 * Import FAQ from JSON
	 */
	async importFromJSON(jsonData: string) {
		return this.service.importFromJSON(jsonData)
	}

	/**
	 * Export FAQ to CSV
	 */
	async exportToCSV() {
		return this.service.exportToCSV()
	}

	/**
	 * Import FAQ from CSV
	 */
	async importFromCSV(csvData: string) {
		return this.service.importFromCSV(csvData)
	}

	/**
	 * Generate FAQ sitemap
	 */
	async generateSitemap() {
		return this.service.generateSitemap()
	}

	/**
	 * Get FAQ by slug
	 */
	async getFAQBySlug(slug: string) {
		return this.service.getFAQBySlug(slug)
	}
}