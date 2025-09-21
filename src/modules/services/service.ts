import { ServiceRepository } from './repository.js'
import { ServiceValidator } from './validator.js'
import type { Service, CreateServiceRequest, UpdateServiceRequest } from '../../types/models.js'
import type {
	ServiceModuleConfig,
	ServiceFilters,
	ServiceStats,
	ServiceSearchOptions,
	ServiceFeature,
	ServicePricing
} from './types.js'

export class ServiceService {
	constructor(
		private repository: ServiceRepository,
		private validator: ServiceValidator,
		private config: ServiceModuleConfig
	) {}

	/**
	 * Get all services with filtering and pagination
	 */
	async getServices(options: ServiceFilters = {}) {
		return this.repository.findAll(options)
	}

	/**
	 * Get a single service by ID
	 */
	async getService(id: string): Promise<Service | null> {
		return this.repository.findById(id)
	}

	/**
	 * Get a service by slug
	 */
	async getServiceBySlug(slug: string): Promise<Service | null> {
		return this.repository.findBySlug(slug)
	}

	/**
	 * Create a new service
	 */
	async createService(serviceData: CreateServiceRequest): Promise<Service> {
		const validation = this.validator.validateCreate(serviceData)
		if (!validation.isValid) {
			throw new Error(`Validation failed: ${validation.errors.join(', ')}`)
		}

		// Check for duplicate slug
		const existingServices = await this.getServices()
		if (this.validator.isDuplicateSlug(serviceData.slug, existingServices.services)) {
			throw new Error(`Service with slug "${serviceData.slug}" already exists`)
		}

		// Get the highest order number for new service
		const highestOrderService = existingServices.services.reduce((max, service) =>
			service.order > max.order ? service : max, { order: 0 } as Service)

		const service: Service = {
			id: this.generateId(),
			name: serviceData.name,
			slug: serviceData.slug,
			description: this.validator.sanitizeHTML(serviceData.description),
			overview: this.validator.sanitizeHTML(serviceData.overview),
			category: serviceData.category,
			features: serviceData.features || [],
			pricing: serviceData.pricing || [],
			active: serviceData.active !== false,
			featured: serviceData.featured || false,
			order: serviceData.order || highestOrderService.order + 1,
			image: serviceData.image || '',
			images: serviceData.images || [],
			tags: serviceData.tags || [],
			publishedAt: new Date(),
			updatedAt: new Date(),
			createdAt: new Date(),
			meta: {
				title: serviceData.meta?.title,
				description: serviceData.meta?.description,
				keywords: serviceData.meta?.keywords,
				robots: serviceData.meta?.robots,
				ogImage: serviceData.meta?.ogImage
			}
		}

		return this.repository.create(service)
	}

	/**
	 * Update an existing service
	 */
	async updateService(id: string, updateData: UpdateServiceRequest): Promise<Service> {
		const existingService = await this.getService(id)
		if (!existingService) {
			throw new Error('Service not found')
		}

		const validation = this.validator.validateUpdate(updateData)
		if (!validation.isValid) {
			throw new Error(`Validation failed: ${validation.errors.join(', ')}`)
		}

		// Check for slug conflict if slug is being updated
		if (updateData.slug && updateData.slug !== existingService.slug) {
			const existingServices = await this.getServices()
			const otherServices = existingServices.services.filter(s => s.id !== id)
			if (this.validator.isDuplicateSlug(updateData.slug, otherServices)) {
				throw new Error(`Service with slug "${updateData.slug}" already exists`)
			}
		}

		const updatedService: Partial<Service> = {
			...updateData,
			updatedAt: new Date()
		}

		// Sanitize HTML content if it's being updated
		if (updateData.description) {
			updatedService.description = this.validator.sanitizeHTML(updateData.description)
		}
		if (updateData.overview) {
			updatedService.overview = this.validator.sanitizeHTML(updateData.overview)
		}

		return this.repository.update(id, updatedService)
	}

	/**
	 * Delete a service
	 */
	async deleteService(id: string, permanent: boolean = false): Promise<void> {
		if (permanent) {
			return this.repository.delete(id)
		} else {
			// Soft delete by deactivating
			const updateData: Partial<Service> = {
				active: false,
				updatedAt: new Date()
			}
			await this.repository.update(id, updateData)
		}
	}

	/**
	 * Get service categories
	 */
	async getCategories() {
		return this.repository.getCategories()
	}

	/**
	 * Get service statistics
	 */
	async getStats(): Promise<ServiceStats> {
		return this.repository.getStats()
	}

	/**
	 * Search services
	 */
	async search(query: string, options: ServiceSearchOptions = {}) {
		return this.repository.search(query, options)
	}

	/**
	 * Get featured services
	 */
	async getFeaturedServices(options: { limit?: number; category?: string } = {}) {
		return this.getServices({
			...options,
			featured: true,
			active: true
		})
	}

	/**
	 * Get active services
	 */
	async getActiveServices(options: { limit?: number; category?: string } = {}) {
		return this.getServices({
			...options,
			active: true
		})
	}

	/**
	 * Get services by category
	 */
	async getServicesByCategory(category: string, options: Omit<ServiceFilters, 'category'> = {}) {
		return this.getServices({ ...options, category })
	}

	/**
	 * Get service pricing options
	 */
	async getServicePricing(serviceId: string): Promise<ServicePricing[]> {
		const service = await this.getService(serviceId)
		if (!service) {
			throw new Error('Service not found')
		}
		return service.pricing
	}

	/**
	 * Get service features
	 */
	async getServiceFeatures(serviceId: string): Promise<ServiceFeature[]> {
		const service = await this.getService(serviceId)
		if (!service) {
			throw new Error('Service not found')
		}
		return service.features
	}

	/**
	 * Activate a service
	 */
	async activateService(id: string): Promise<Service> {
		const service = await this.getService(id)
		if (!service) {
			throw new Error('Service not found')
		}

		return this.repository.update(id, {
			active: true,
			updatedAt: new Date()
		})
	}

	/**
	 * Deactivate a service
	 */
	async deactivateService(id: string): Promise<Service> {
		const service = await this.getService(id)
		if (!service) {
			throw new Error('Service not found')
		}

		return this.repository.update(id, {
			active: false,
			updatedAt: new Date()
		})
	}

	/**
	 * Feature a service
	 */
	async featureService(id: string): Promise<Service> {
		const service = await this.getService(id)
		if (!service) {
			throw new Error('Service not found')
		}

		return this.repository.update(id, {
			featured: true,
			updatedAt: new Date()
		})
	}

	/**
	 * Unfeature a service
	 */
	async unfeatureService(id: string): Promise<Service> {
		const service = await this.getService(id)
		if (!service) {
			throw new Error('Service not found')
		}

		return this.repository.update(id, {
			featured: false,
			updatedAt: new Date()
		})
	}

	/**
	 * Reorder services
	 */
	async reorderServices(serviceIds: string[]): Promise<void> {
		const validation = this.validator.validateReorder(serviceIds)
		if (!validation.isValid) {
			throw new Error(`Validation failed: ${validation.errors.join(', ')}`)
		}

		return this.repository.reorder(serviceIds)
	}

	/**
	 * Add pricing to service
	 */
	async addPricingToService(serviceId: string, pricing: Omit<ServicePricing, 'id'>): Promise<Service> {
		const service = await this.getService(serviceId)
		if (!service) {
			throw new Error('Service not found')
		}

		const validation = this.validator.validatePricing(pricing)
		if (!validation.isValid) {
			throw new Error(`Validation failed: ${validation.errors.join(', ')}`)
		}

		const newPricing: ServicePricing = {
			...pricing,
			id: this.generateId()
		}

		const updatedPricing = [...service.pricing, newPricing]

		return this.repository.update(serviceId, {
			pricing: updatedPricing,
			updatedAt: new Date()
		})
	}

	/**
	 * Update service pricing
	 */
	async updateServicePricing(serviceId: string, pricingId: string, updateData: Partial<ServicePricing>): Promise<Service> {
		const service = await this.getService(serviceId)
		if (!service) {
			throw new Error('Service not found')
		}

		const pricingIndex = service.pricing.findIndex(p => p.id === pricingId)
		if (pricingIndex === -1) {
			throw new Error('Pricing not found')
		}

		const validation = this.validator.validatePricing(updateData)
		if (!validation.isValid) {
			throw new Error(`Validation failed: ${validation.errors.join(', ')}`)
		}

		const updatedPricing = [...service.pricing]
		updatedPricing[pricingIndex] = { ...updatedPricing[pricingIndex], ...updateData }

		return this.repository.update(serviceId, {
			pricing: updatedPricing,
			updatedAt: new Date()
		})
	}

	/**
	 * Remove pricing from service
	 */
	async removePricingFromService(serviceId: string, pricingId: string): Promise<Service> {
		const service = await this.getService(serviceId)
		if (!service) {
			throw new Error('Service not found')
		}

		const updatedPricing = service.pricing.filter(p => p.id !== pricingId)

		return this.repository.update(serviceId, {
			pricing: updatedPricing,
			updatedAt: new Date()
		})
	}

	/**
	 * Add feature to service
	 */
	async addFeatureToService(serviceId: string, feature: Omit<ServiceFeature, 'id'>): Promise<Service> {
		const service = await this.getService(serviceId)
		if (!service) {
			throw new Error('Service not found')
		}

		const validation = this.validator.validateFeature(feature)
		if (!validation.isValid) {
			throw new Error(`Validation failed: ${validation.errors.join(', ')}`)
		}

		const newFeature: ServiceFeature = {
			...feature,
			id: this.generateId()
		}

		const updatedFeatures = [...service.features, newFeature]

		return this.repository.update(serviceId, {
			features: updatedFeatures,
			updatedAt: new Date()
		})
	}

	/**
	 * Update service feature
	 */
	async updateServiceFeature(serviceId: string, featureId: string, updateData: Partial<ServiceFeature>): Promise<Service> {
		const service = await this.getService(serviceId)
		if (!service) {
			throw new Error('Service not found')
		}

		const featureIndex = service.features.findIndex(f => f.id === featureId)
		if (featureIndex === -1) {
			throw new Error('Feature not found')
		}

		const validation = this.validator.validateFeature(updateData)
		if (!validation.isValid) {
			throw new Error(`Validation failed: ${validation.errors.join(', ')}`)
		}

		const updatedFeatures = [...service.features]
		updatedFeatures[featureIndex] = { ...updatedFeatures[featureIndex], ...updateData }

		return this.repository.update(serviceId, {
			features: updatedFeatures,
			updatedAt: new Date()
		})
	}

	/**
	 * Remove feature from service
	 */
	async removeFeatureFromService(serviceId: string, featureId: string): Promise<Service> {
		const service = await this.getService(serviceId)
		if (!service) {
			throw new Error('Service not found')
		}

		const updatedFeatures = service.features.filter(f => f.id !== featureId)

		return this.repository.update(serviceId, {
			features: updatedFeatures,
			updatedAt: new Date()
		})
	}

	/**
	 * Get service analytics (mock implementation)
	 */
	async getAnalytics() {
		// Mock analytics data for now
		return {
			totalServices: 15,
			activeServices: 12,
			featuredServices: 5,
			totalCategories: 8,
			topCategories: [
				{ name: 'Development', count: 6, avgPrice: 2500 },
				{ name: 'Design', count: 4, avgPrice: 1800 },
				{ name: 'Marketing', count: 3, avgPrice: 1200 }
			],
			pricingDistribution: [
				{ range: '0-1000', count: 3 },
				{ range: '1000-5000', count: 8 },
				{ range: '5000+', count: 4 }
			],
			monthlyViews: [
				{ month: 'Jan', views: 1200 },
				{ month: 'Feb', views: 1500 },
				{ month: 'Mar', views: 1800 }
			]
		}
	}

	/**
	 * Generate service backup
	 */
	async generateBackup() {
		const services = await this.getServices()
		const stats = await this.getStats()

		return {
			version: '1.0.0',
			createdAt: new Date(),
			services: services.services,
			settings: this.config,
			stats
		}
	}

	/**
	 * Restore services from backup
	 */
	async restoreFromBackup(backup: any) {
		// Validate backup structure
		if (!backup.version || !backup.services || !backup.settings) {
			throw new Error('Invalid backup format')
		}

		// Restore services
		for (const serviceData of backup.services) {
			const existingService = await this.getService(serviceData.id)
			if (existingService) {
				await this.updateService(serviceData.id, serviceData)
			} else {
				await this.createService(serviceData)
			}
		}

		return {
			message: `Successfully restored ${backup.services.length} services`,
			stats: await this.getStats()
		}
	}

	/**
	 * Generate services page HTML
	 */
	async generateServicesPageHTML(options: {
		layout?: 'grid' | 'list' | 'cards'
		showPricing?: boolean
		showFeatures?: boolean
		maxServices?: number
	} = {}): Promise<string> {
		const services = await this.getActiveServices({ limit: options.maxServices || 12 })
		const layout = options.layout || 'grid'
		const showPricing = options.showPricing !== false
		const showFeatures = options.showFeatures !== false

		let html = `<div class="services-page services-page--${layout}">`

		html += `<div class="services-page__services">`

		services.services.forEach(service => {
			html += `
				<div class="service service--${layout}">
					${service.image ? `<img src="${service.image}" alt="${service.name}" class="service__image">` : ''}
					<div class="service__info">
						<h3 class="service__name">${service.name}</h3>
						${service.category ? `<p class="service__category">${service.category}</p>` : ''}
						<p class="service__description">${this.validator.generateExcerpt(service.description, 150)}</p>
						${showFeatures && service.features.length > 0 ? `
							<div class="service__features">
								<h4>Features:</h4>
								<ul>
									${service.features.slice(0, 3).map(feature => `
										<li>${feature.title}</li>
									`).join('')}
								</ul>
							</div>
						` : ''}
						${showPricing && service.pricing.length > 0 ? `
							<div class="service__pricing">
								<h4>Pricing:</h4>
								<div class="service__price">
									Starting at $${Math.min(...service.pricing.map(p => p.price))}
								</div>
							</div>
						` : ''}
					</div>
				</div>
			`
		})

		html += '</div></div>'

		return html
	}

	/**
	 * Generate pricing table HTML
	 */
	async generatePricingTableHTML(serviceId?: string): Promise<string> {
		let services: Service[]

		if (serviceId) {
			const service = await this.getService(serviceId)
			if (!service) {
				throw new Error('Service not found')
			}
			services = [service]
		} else {
			const allServices = await this.getActiveServices()
			services = allServices.services
		}

		let html = `<div class="pricing-table">`

		services.forEach(service => {
			html += `
				<div class="pricing-table__service">
					<h3 class="pricing-table__service-name">${service.name}</h3>
					<div class="pricing-table__plans">
			`

			service.pricing.forEach(pricing => {
				html += `
					<div class="pricing-table__plan ${pricing.popular ? 'pricing-table__plan--popular' : ''}">
						<h4 class="pricing-table__plan-name">${pricing.name}</h4>
						<div class="pricing-table__plan-price">$${pricing.price}</div>
						<div class="pricing-table__plan-cycle">${pricing.billingCycle}</div>
						${pricing.description ? `<p class="pricing-table__plan-description">${pricing.description}</p>` : ''}
						<ul class="pricing-table__plan-features">
							${pricing.features.map(feature => `
								<li>${feature}</li>
							`).join('')}
						</ul>
					</div>
				`
			})

			html += `
					</div>
				</div>
			`
		})

		html += '</div>'

		return html
	}

	/**
	 * Get related services
	 */
	async getRelatedServices(serviceId: string, options: {
		limit?: number
		byCategory?: boolean
	} = {}): Promise<Service[]> {
		const service = await this.getService(serviceId)
		if (!service) {
			throw new Error('Service not found')
		}

		const limit = options.limit || 5
		let relatedServices: Service[] = []

		if (options.byCategory && service.category) {
			// Get services from the same category
			const categoryServices = await this.getServicesByCategory(service.category, {
				limit: limit + 1,
				active: true
			})
			relatedServices = categoryServices.services.filter(s => s.id !== serviceId)
		} else {
			// Get services with similar tags
			const allServices = await this.getActiveServices()
			const otherServices = allServices.services.filter(s => s.id !== serviceId)

			// Calculate similarity based on tags
			const serviceTags = new Set(service.tags || [])
			const servicesWithScore = otherServices.map(s => {
				const otherTags = new Set(s.tags || [])
				const intersection = new Set([...serviceTags].filter(tag => otherTags.has(tag)))
				const similarity = intersection.size / Math.max(serviceTags.size, otherTags.size, 1)
				return { service: s, similarity }
			})

			relatedServices = servicesWithScore
				.sort((a, b) => b.similarity - a.similarity)
				.slice(0, limit)
				.map(item => item.service)
		}

		return relatedServices
	}

	/**
	 * Helper methods
	 */
	private generateId(): string {
		return `service_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
	}

	/**
	 * Generate summary text from description
	 */
	generateSummary(description: string, maxLength: number = 150): string {
		return this.validator.generateExcerpt(description, maxLength)
	}

	/**
	 * Validate service data for publishing
	 */
	validateForPublishing(serviceData: Partial<Service>): { isValid: boolean; errors: string[] } {
		const errors: string[] = []

		// Check required fields for publishing
		if (!serviceData.name) errors.push('Name is required for publishing')
		if (!serviceData.description) errors.push('Description is required for publishing')
		if (!serviceData.overview) errors.push('Overview is required for publishing')
		if (!serviceData.image) errors.push('Image is required for publishing')
		if (!serviceData.category) errors.push('Category is required for publishing')
		if (!serviceData.features || serviceData.features.length === 0) errors.push('At least one feature is required for publishing')
		if (!serviceData.pricing || serviceData.pricing.length === 0) errors.push('At least one pricing option is required for publishing')

		return {
			isValid: errors.length === 0,
			errors
		}
	}
}