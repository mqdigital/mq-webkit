import { existsSync, mkdirSync, readFileSync, writeFileSync, unlinkSync, readdirSync, statSync } from 'node:fs'
import { join, dirname } from 'node:path'
import type { Service, CreateServiceRequest, UpdateServiceRequest } from '../../types/models.js'
import type {
	ServiceFilters,
	ServiceStats,
	ServiceSearchOptions,
	ServiceFeature,
	ServicePricing
} from './types.js'

export class ServiceRepository {
	private storagePath: string

	constructor(storagePath: string) {
		this.storagePath = storagePath
		this.ensureStorageDirectory()
	}

	/**
	 * Find all services with filtering and pagination
	 */
	async findAll(options: ServiceFilters = {}): Promise<{
		services: Service[]
		total: number
		page: number
		limit: number
		hasNext: boolean
	}> {
		const {
			page = 1,
			limit = 10,
			category,
			featured,
			active,
			sortBy = 'order',
			sortOrder = 'asc',
			dateFrom,
			dateTo
		} = options

		let services = await this.loadAllServices()

		// Apply filters
		if (category) {
			services = services.filter(service =>
				service.category?.toLowerCase() === category.toLowerCase()
			)
		}

		if (featured !== undefined) {
			services = services.filter(service => service.featured === featured)
		}

		if (active !== undefined) {
			services = services.filter(service => service.active === active)
		}

		if (dateFrom) {
			services = services.filter(service => service.publishedAt >= dateFrom)
		}

		if (dateTo) {
			services = services.filter(service => service.publishedAt <= dateTo)
		}

		// Sort services
		services.sort((a, b) => {
			let aValue: any, bValue: any

			switch (sortBy) {
				case 'name':
					aValue = a.name.toLowerCase()
					bValue = b.name.toLowerCase()
					break
				case 'category':
					aValue = a.category?.toLowerCase() || ''
					bValue = b.category?.toLowerCase() || ''
					break
				case 'createdAt':
					aValue = a.createdAt.getTime()
					bValue = b.createdAt.getTime()
					break
				case 'updatedAt':
					aValue = a.updatedAt.getTime()
					bValue = b.updatedAt.getTime()
					break
				case 'price':
					aValue = this.getLowestPrice(a)
					bValue = this.getLowestPrice(b)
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
		const total = services.length
		const startIndex = (page - 1) * limit
		const endIndex = startIndex + limit
		const paginatedServices = services.slice(startIndex, endIndex)

		return {
			services: paginatedServices,
			total,
			page,
			limit,
			hasNext: endIndex < total
		}
	}

	/**
	 * Find a service by ID
	 */
	async findById(id: string): Promise<Service | null> {
		const services = await this.loadAllServices()
		return services.find(service => service.id === id) || null
	}

	/**
	 * Find a service by slug
	 */
	async findBySlug(slug: string): Promise<Service | null> {
		const services = await this.loadAllServices()
		return services.find(service => service.slug === slug) || null
	}

	/**
	 * Create a new service
	 */
	async create(service: Service): Promise<Service> {
		const services = await this.loadAllServices()

		// Check for duplicate slug
		if (services.some(s => s.slug === service.slug)) {
			throw new Error(`Service with slug "${service.slug}" already exists`)
		}

		services.push(service)
		await this.saveAllServices(services)

		return service
	}

	/**
	 * Update an existing service
	 */
	async update(id: string, updateData: Partial<UpdateServiceRequest>): Promise<Service> {
		const services = await this.loadAllServices()
		const serviceIndex = services.findIndex(service => service.id === id)

		if (serviceIndex === -1) {
			throw new Error('Service not found')
		}

		const existingService = services[serviceIndex]
		const updatedService = {
			...existingService,
			...updateData,
			updatedAt: new Date()
		}

		// Check for slug conflict if slug is being updated
		if (updateData.slug && updateData.slug !== existingService.slug) {
			const slugConflict = services.find(s => s.id !== id && s.slug === updateData.slug)
			if (slugConflict) {
				throw new Error(`Service with slug "${updateData.slug}" already exists`)
			}
		}

		services[serviceIndex] = updatedService
		await this.saveAllServices(services)

		return updatedService
	}

	/**
	 * Delete a service
	 */
	async delete(id: string): Promise<void> {
		const services = await this.loadAllServices()
		const filteredServices = services.filter(service => service.id !== id)

		if (filteredServices.length === services.length) {
			throw new Error('Service not found')
		}

		await this.saveAllServices(filteredServices)
	}

	/**
	 * Get all categories
	 */
	async getCategories(): Promise<Array<{ name: string; count: number }>> {
		const services = await this.loadAllServices()
		const categoryMap = new Map<string, number>()

		services.forEach(service => {
			if (service.category) {
				const count = categoryMap.get(service.category) || 0
				categoryMap.set(service.category, count + 1)
			}
		})

		return Array.from(categoryMap.entries()).map(([name, count]) => ({ name, count }))
	}

	/**
	 * Get service statistics
	 */
	async getStats(): Promise<ServiceStats> {
		const services = await this.loadAllServices()
		const now = new Date()
		const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
		const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000)
		const monthAgo = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000)

		const stats: ServiceStats = {
			total: services.length,
			active: services.filter(s => s.active).length,
			inactive: services.filter(s => !s.active).length,
			featured: services.filter(s => s.featured).length,
			categories: {},
			thisMonth: 0,
			thisWeek: 0,
			today: 0
		}

		// Calculate categories
		services.forEach(service => {
			if (service.category) {
				stats.categories[service.category] = (stats.categories[service.category] || 0) + 1
			}
		})

		// Calculate time-based stats
		services.forEach(service => {
			if (service.publishedAt >= today) {
				stats.today++
			}
			if (service.publishedAt >= weekAgo) {
				stats.thisWeek++
			}
			if (service.publishedAt >= monthAgo) {
				stats.thisMonth++
			}
		})

		return stats
	}

	/**
	 * Search services
	 */
	async search(query: string, options: ServiceSearchOptions = {}): Promise<Service[]> {
		const { fields = ['name', 'description', 'overview', 'features', 'category'], fuzzy = true, limit = 10 } = options
		const services = await this.loadAllServices()
		const searchLower = query.toLowerCase()
		const results: Service[] = []

		for (const service of services) {
			let score = 0

			// Name search (highest weight)
			if (fields.includes('name') && service.name.toLowerCase().includes(searchLower)) {
				score += 10
			}

			// Description search (high weight)
			if (fields.includes('description') && service.description.toLowerCase().includes(searchLower)) {
				score += 8
			}

			// Overview search (medium weight)
			if (fields.includes('overview') && service.overview.toLowerCase().includes(searchLower)) {
				score += 6
			}

			// Features search (medium weight)
			if (fields.includes('features')) {
				service.features.forEach(feature => {
					if (feature.title.toLowerCase().includes(searchLower) ||
						feature.description.toLowerCase().includes(searchLower)) {
						score += 4
					}
				})
			}

			// Category search (low weight)
			if (fields.includes('category') && service.category?.toLowerCase().includes(searchLower)) {
				score += 2
			}

			if (score > 0) {
				results.push({ ...service, relevanceScore: score })
			}
		}

		// Sort by relevance score and limit results
		return results
			.sort((a, b) => (b as any).relevanceScore - (a as any).relevanceScore)
			.slice(0, limit)
	}

	/**
	 * Reorder services
	 */
	async reorder(serviceIds: string[]): Promise<void> {
		const services = await this.loadAllServices()

		serviceIds.forEach((id, index) => {
			const service = services.find(s => s.id === id)
			if (service) {
				service.order = index + 1
				service.updatedAt = new Date()
			}
		})

		await this.saveAllServices(services)
	}

	/**
	 * Get lowest price for a service
	 */
	private getLowestPrice(service: Service): number {
		if (service.pricing.length === 0) return 0
		return Math.min(...service.pricing.map(p => p.price))
	}

	/**
	 * Private helper methods
	 */
	private ensureStorageDirectory(): void {
		if (!existsSync(this.storagePath)) {
			mkdirSync(this.storagePath, { recursive: true })
		}
	}

	private async loadAllServices(): Promise<Service[]> {
		const filePath = join(this.storagePath, 'services.json')

		if (!existsSync(filePath)) {
			return []
		}

		try {
			const content = readFileSync(filePath, 'utf-8')
			const data = JSON.parse(content)
			return data.map((service: any) => ({
				...service,
				createdAt: new Date(service.createdAt),
				updatedAt: new Date(service.updatedAt),
				publishedAt: new Date(service.publishedAt)
			}))
		} catch (error) {
			console.error('Error loading services:', error)
			return []
		}
	}

	private async saveAllServices(services: Service[]): Promise<void> {
		const filePath = join(this.storagePath, 'services.json')
		const content = JSON.stringify(services, null, 2)
		writeFileSync(filePath, content, 'utf-8')
	}
}