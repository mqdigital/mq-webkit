import { CaseStudyRepository } from './repository.js'
import { CaseStudyValidator } from './validator.js'
import type { CaseStudy, CreateCaseStudyRequest, UpdateCaseStudyRequest } from '../../types/models.js'
import type {
	CaseStudyModuleConfig,
	CaseStudyFilters,
	CaseStudyStats,
	CaseStudySearchOptions,
	CaseStudyRelatedOptions
} from './types.js'

export class CaseStudyService {
	constructor(
		private repository: CaseStudyRepository,
		private validator: CaseStudyValidator,
		private config: CaseStudyModuleConfig
	) {}

	/**
	 * Get all case studies with filtering and pagination
	 */
	async getCaseStudies(options: CaseStudyFilters = {}) {
		return this.repository.findAll(options)
	}

	/**
	 * Get a single case study by ID or slug
	 */
	async getCaseStudy(identifier: string, bySlug: boolean = false) {
		if (bySlug) {
			return this.repository.findBySlug(identifier)
		}
		return this.repository.findById(identifier)
	}

	/**
	 * Create a new case study
	 */
	async createCaseStudy(studyData: CreateCaseStudyRequest) {
		const validation = this.validator.validateCreate(studyData)
		if (!validation.isValid) {
			throw new Error(`Validation failed: ${validation.errors.join(', ')}`)
		}

		// Generate slug if not provided
		const slug = studyData.slug || this.validator.generateSlug(studyData.title)

		const caseStudy: CaseStudy = {
			id: this.generateId(),
			slug,
			title: studyData.title,
			client: studyData.client,
			industry: studyData.industry,
			category: studyData.category,
			challenge: studyData.challenge,
			solution: studyData.solution,
			results: studyData.results,
			technologies: studyData.technologies,
			duration: studyData.duration || this.config.defaultDuration,
			teamSize: studyData.teamSize,
			budget: studyData.budget,
			website: studyData.website,
			publishedAt: studyData.status === 'published' ? new Date() : undefined,
			updatedAt: new Date(),
			createdAt: new Date(),
			featured: studyData.featured || false,
			image: studyData.image || '',
			images: studyData.images || [],
			tags: studyData.tags || [],
			status: studyData.status || 'draft',
			testimonial: studyData.testimonial
		}

		return this.repository.create(caseStudy)
	}

	/**
	 * Update an existing case study
	 */
	async updateCaseStudy(id: string, updateData: UpdateCaseStudyRequest) {
		const existingStudy = await this.getCaseStudy(id)
		if (!existingStudy) {
			throw new Error('Case study not found')
		}

		const validation = this.validator.validateUpdate(updateData)
		if (!validation.isValid) {
			throw new Error(`Validation failed: ${validation.errors.join(', ')}`)
		}

		// Generate new slug if title changed and slug not provided
		let slug = existingStudy.slug
		if (updateData.title && updateData.title !== existingStudy.title && !updateData.slug) {
			slug = this.validator.generateSlug(updateData.title)
		} else if (updateData.slug) {
			slug = updateData.slug
		}

		const updatedStudy: Partial<CaseStudy> = {
			...updateData,
			slug,
			updatedAt: new Date()
		}

		// Handle status changes
		if (updateData.status === 'published' && existingStudy.status !== 'published') {
			updatedStudy.publishedAt = new Date()
		}

		return this.repository.update(id, updatedStudy)
	}

	/**
	 * Delete a case study
	 */
	async deleteCaseStudy(id: string, permanent: boolean = false) {
		if (permanent) {
			return this.repository.delete(id)
		} else {
			// Soft delete by archiving
			return this.repository.update(id, { status: 'archived', updatedAt: new Date() })
		}
	}

	/**
	 * Get case study industries
	 */
	async getIndustries() {
		return this.repository.getIndustries()
	}

	/**
	 * Get case study technologies
	 */
	async getTechnologies() {
		return this.repository.getTechnologies()
	}

	/**
	 * Get case study statistics
	 */
	async getStats(): Promise<CaseStudyStats> {
		return this.repository.getStats()
	}

	/**
	 * Search case studies
	 */
	async search(query: string, options: CaseStudySearchOptions = {}) {
		return this.repository.search(query, options)
	}

	/**
	 * Get related case studies
	 */
	async getRelatedCaseStudies(studyId: string, options: CaseStudyRelatedOptions = {}) {
		const study = await this.getCaseStudy(studyId)
		if (!study) {
			throw new Error('Case study not found')
		}

		return this.repository.findRelated(study, options)
	}

	/**
	 * Get featured case studies
	 */
	async getFeaturedCaseStudies(options: { limit?: number; industry?: string } = {}) {
		return this.getCaseStudies({
			...options,
			featured: true,
			status: 'published'
		})
	}

	/**
	 * Get recent case studies
	 */
	async getRecentCaseStudies(options: { limit?: number; days?: number } = {}) {
		const dateFrom = options.days ? new Date(Date.now() - options.days * 24 * 60 * 60 * 1000) : undefined

		return this.getCaseStudies({
			...options,
			dateFrom,
			status: 'published',
			sortBy: 'publishedAt',
			sortOrder: 'desc'
		})
	}

	/**
	 * Get case studies by industry
	 */
	async getCaseStudiesByIndustry(industry: string, options: Omit<CaseStudyFilters, 'industry'> = {}) {
		return this.getCaseStudies({ ...options, industry })
	}

	/**
	 * Get case studies by client
	 */
	async getCaseStudiesByClient(client: string, options: Omit<CaseStudyFilters, 'client'> = {}) {
		return this.getCaseStudies({ ...options, client })
	}

	/**
	 * Get case studies by technology
	 */
	async getCaseStudiesByTechnology(technology: string, options: Omit<CaseStudyFilters, 'technology'> = {}) {
		return this.getCaseStudies({ ...options, technology })
	}

	/**
	 * Get case studies by category
	 */
	async getCaseStudiesByCategory(category: string, options: Omit<CaseStudyFilters, 'category'> = {}) {
		return this.getCaseStudies({ ...options, category })
	}

	/**
	 * Publish a draft case study
	 */
	async publishCaseStudy(id: string) {
		return this.repository.update(id, {
			status: 'published',
			publishedAt: new Date(),
			updatedAt: new Date()
		})
	}

	/**
	 * Unpublish a case study (move to draft)
	 */
	async unpublishCaseStudy(id: string) {
		return this.repository.update(id, {
			status: 'draft',
			publishedAt: undefined,
			updatedAt: new Date()
		})
	}

	/**
	 * Archive a case study
	 */
	async archiveCaseStudy(id: string) {
		return this.repository.update(id, {
			status: 'archived',
			updatedAt: new Date()
		})
	}

	/**
	 * Get popular case studies (by views or engagement)
	 */
	async getPopularCaseStudies(options: { limit?: number; period?: 'week' | 'month' | 'year' | 'all' } = {}) {
		// For now, we'll use a simple approach based on published date
		// In a real implementation, this would use view counts or engagement metrics
		return this.getCaseStudies({
			...options,
			status: 'published',
			sortBy: 'publishedAt',
			sortOrder: 'desc'
		})
	}

	/**
	 * Get case study categories
	 */
	async getCategories() {
		return this.repository.getCategories()
	}

	/**
	 * Get case studies by date range
	 */
	async getCaseStudiesByDateRange(startDate: Date, endDate: Date, options: Omit<CaseStudyFilters, 'dateFrom' | 'dateTo'> = {}) {
		return this.getCaseStudies({
			...options,
			dateFrom: startDate,
			dateTo: endDate,
			status: 'published'
		})
	}

	/**
	 * Get case study analytics (mock implementation)
	 */
	async getAnalytics() {
		// Mock analytics data for now
		return {
			totalViews: 45230,
			uniqueViews: 23450,
			averageReadTime: 4.2,
			bounceRate: 28.5,
			popularCaseStudies: [
				{ id: 'case-1', title: 'E-commerce Platform Redesign', views: 3420, engagement: 92 },
				{ id: 'case-2', title: 'Mobile Banking App', views: 2890, engagement: 87 },
				{ id: 'case-3', title: 'SaaS Dashboard Optimization', views: 2150, engagement: 85 }
			],
			industryPerformance: {
				'E-commerce': { views: 15200, studies: 8, engagement: 89 },
				'Finance': { views: 12300, studies: 6, engagement: 86 },
				'Healthcare': { views: 9800, studies: 5, engagement: 84 }
			},
			technologyPerformance: {
				'React': { views: 18500, studies: 12, engagement: 88 },
				'Node.js': { views: 14200, studies: 10, engagement: 85 },
				'Python': { views: 9800, studies: 7, engagement: 83 }
			}
		}
	}

	/**
	 * Generate case study backup
	 */
	async generateBackup() {
		const caseStudies = await this.getCaseStudies()
		const stats = await this.getStats()

		return {
			version: '1.0.0',
			createdAt: new Date(),
			caseStudies: caseStudies.caseStudies,
			settings: this.config,
			stats
		}
	}

	/**
	 * Restore case studies from backup
	 */
	async restoreFromBackup(backup: any) {
		// Validate backup structure
		if (!backup.version || !backup.caseStudies || !backup.settings) {
			throw new Error('Invalid backup format')
		}

		// Restore case studies
		for (const studyData of backup.caseStudies) {
			const existingStudy = await this.getCaseStudy(studyData.id)
			if (existingStudy) {
				await this.updateCaseStudy(studyData.id, studyData)
			} else {
				await this.createCaseStudy(studyData)
			}
		}

		return {
			message: `Successfully restored ${backup.caseStudies.length} case studies`,
			stats: await this.getStats()
		}
	}

	/**
	 * Helper methods
	 */
	private generateId(): string {
		return `case_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
	}

	/**
	 * Generate summary text from results
	 */
	generateSummary(results: string, maxLength: number = 150): string {
		const plainText = results.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim()

		if (plainText.length <= maxLength) {
			return plainText
		}

		const lastSpace = plainText.lastIndexOf(' ', maxLength)
		if (lastSpace === -1) {
			return plainText.substring(0, maxLength) + '...'
		}

		return plainText.substring(0, lastSpace) + '...'
	}

	/**
	 * Validate case study data for publishing
	 */
	validateForPublishing(studyData: Partial<CaseStudy>): { isValid: boolean; errors: string[] } {
		const errors: string[] = []

		// Check required fields for publishing
		if (!studyData.title) errors.push('Title is required for publishing')
		if (!studyData.client) errors.push('Client is required for publishing')
		if (!studyData.industry) errors.push('Industry is required for publishing')
		if (!studyData.challenge) errors.push('Challenge is required for publishing')
		if (!studyData.solution) errors.push('Solution is required for publishing')
		if (!studyData.results) errors.push('Results are required for publishing')
		if (!studyData.technologies || studyData.technologies.length === 0) {
			errors.push('At least one technology is required for publishing')
		}

		// Check image requirements
		if (!studyData.image || studyData.image.length === 0) {
			errors.push('Featured image is required for publishing')
		}

		// Check testimonial (recommended but not required)
		if (!studyData.testimonial) {
			errors.push('Client testimonial is recommended for publishing')
		}

		return {
			isValid: errors.length === 0,
			errors
		}
	}
}