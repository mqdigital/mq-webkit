import { ServiceService } from './service.js'
import { ServiceRepository } from './repository.js'
import { ServiceValidator } from './validator.js'
import type { Service, CreateServiceRequest, UpdateServiceRequest } from '../../types/models.js'
import type { ServiceModuleConfig } from './types.js'

export class ServiceModule {
	private service: ServiceService
	private repository: ServiceRepository
	private validator: ServiceValidator
	private config: ServiceModuleConfig

	constructor(config?: Partial<ServiceModuleConfig>) {
		this.config = {
			storagePath: 'content/services',
			imagePath: 'static/images/services',
			maxDescriptionLength: 500,
			maxOverviewLength: 1000,
			enableCategories: true,
			enableFeatures: true,
			enablePricing: true,
			enableOrdering: true,
			enableFeatured: true,
			...config
		}

		this.repository = new ServiceRepository(this.config.storagePath)
		this.validator = new ServiceValidator(this.config)
		this.service = new ServiceService(this.repository, this.validator, this.config)
	}

	/**
	 * Get all services with filtering and pagination
	 */
	async getServices(options?: {
		page?: number
		limit?: number
		category?: string
		featured?: boolean
		active?: boolean
		sortBy?: 'name' | 'createdAt' | 'updatedAt' | 'order' | 'price'
		sortOrder?: 'asc' | 'desc'
		dateFrom?: Date
		dateTo?: Date
	}) {
		return this.service.getServices(options)
	}

	/**
	 * Get a single service by ID or slug
	 */
	async getService(identifier: string, bySlug: boolean = false) {
		return this.service.getService(identifier, bySlug)
	}

	/**
	 * Create a new service
	 */
	async createService(serviceData: CreateServiceRequest) {
		return this.service.createService(serviceData)
	}

	/**
	 * Update an existing service
	 */
	async updateService(id: string, updateData: UpdateServiceRequest) {
		return this.service.updateService(id, updateData)
	}

	/**
	 * Delete a service
	 */
	async deleteService(id: string, permanent: boolean = false) {
		return this.service.deleteService(id, permanent)
	}

	/**
	 * Get service categories
	 */
	async getCategories() {
		return this.service.getCategories()
	}

	/**
	 * Get service statistics
	 */
	async getStats() {
		return this.service.getStats()
	}

	/**
	 * Search services
	 */
	async search(query: string, options?: {
		limit?: number
		fields?: ('name' | 'description' | 'overview' | 'features' | 'category')[]
		fuzzy?: boolean
		threshold?: number
	}) {
		return this.service.search(query, options)
	}

	/**
	 * Get featured services
	 */
	async getFeaturedServices(options?: {
		limit?: number
		category?: string
	}) {
		return this.service.getFeaturedServices(options)
	}

	/**
	 * Get active services
	 */
	async getActiveServices(options?: {
		limit?: number
		category?: string
	}) {
		return this.service.getActiveServices(options)
	}

	/**
	 * Get services by category
	 */
	async getServicesByCategory(category: string, options?: {
		page?: number
		limit?: number
		active?: boolean
	}) {
		return this.service.getServicesByCategory(category, options)
	}

	/**
	 * Get service pricing options
	 */
	async getServicePricing(serviceId: string) {
		return this.service.getServicePricing(serviceId)
	}

	/**
	 * Get service features
	 */
	async getServiceFeatures(serviceId: string) {
		return this.service.getServiceFeatures(serviceId)
	}

	/**
	 * Activate a service
	 */
	async activateService(id: string) {
		return this.service.activateService(id)
	}

	/**
	 * Deactivate a service
	 */
	async deactivateService(id: string) {
		return this.service.deactivateService(id)
	}

	/**
	 * Feature a service
	 */
	async featureService(id: string) {
		return this.service.featureService(id)
	}

	/**
	 * Unfeature a service
	 */
	async unfeatureService(id: string) {
		return this.service.unfeatureService(id)
	}

	/**
	 * Reorder services
	 */
	async reorderServices(serviceIds: string[]) {
		return this.service.reorderServices(serviceIds)
	}

	/**
	 * Add pricing to service
	 */
	async addPricingToService(serviceId: string, pricing: any) {
		return this.service.addPricingToService(serviceId, pricing)
	}

	/**
	 * Update service pricing
	 */
	async updateServicePricing(serviceId: string, pricingId: string, updateData: any) {
		return this.service.updateServicePricing(serviceId, pricingId, updateData)
	}

	/**
	 * Remove pricing from service
	 */
	async removePricingFromService(serviceId: string, pricingId: string) {
		return this.service.removePricingFromService(serviceId, pricingId)
	}

	/**
	 * Add feature to service
	 */
	async addFeatureToService(serviceId: string, feature: any) {
		return this.service.addFeatureToService(serviceId, feature)
	}

	/**
	 * Update service feature
	 */
	async updateServiceFeature(serviceId: string, featureId: string, updateData: any) {
		return this.service.updateServiceFeature(serviceId, featureId, updateData)
	}

	/**
	 * Remove feature from service
	 */
	async removeFeatureFromService(serviceId: string, featureId: string) {
		return this.service.removeFeatureFromService(serviceId, featureId)
	}

	/**
	 * Validate service data
	 */
	validate(serviceData: Partial<Service>) {
		return this.validator.validate(serviceData)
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
	updateConfig(newConfig: Partial<ServiceModuleConfig>) {
		this.config = { ...this.config, ...newConfig }
	}

	/**
	 * Get service analytics
	 */
	async getAnalytics() {
		return this.service.getAnalytics()
	}

	/**
	 * Generate service backup
	 */
	async generateBackup() {
		return this.service.generateBackup()
	}

	/**
	 * Restore services from backup
	 */
	async restoreFromBackup(backup: any) {
		return this.service.restoreFromBackup(backup)
	}

	/**
	 * Generate services page HTML
	 */
	async generateServicesPageHTML(options?: {
		layout?: 'grid' | 'list' | 'cards'
		showPricing?: boolean
		showFeatures?: boolean
		maxServices?: number
	}) {
		return this.service.generateServicesPageHTML(options)
	}

	/**
	 * Get service by slug
	 */
	async getServiceBySlug(slug: string) {
		return this.service.getService(slug, true)
	}

	/**
	 * Generate pricing table HTML
	 */
	async generatePricingTableHTML(serviceId?: string) {
		return this.service.generatePricingTableHTML(serviceId)
	}

	/**
	 * Get related services
	 */
	async getRelatedServices(serviceId: string, options?: {
		limit?: number
		byCategory?: boolean
	}) {
		return this.service.getRelatedServices(serviceId, options)
	}
}