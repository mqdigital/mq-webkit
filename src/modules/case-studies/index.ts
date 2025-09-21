import { CaseStudyService } from './service.js'
import { CaseStudyRepository } from './repository.js'
import { CaseStudyValidator } from './validator.js'
import type { CaseStudy, CreateCaseStudyRequest, UpdateCaseStudyRequest } from '../../types/models.js'
import type { CaseStudyModuleConfig } from './types.js'

export class CaseStudyModule {
	private service: CaseStudyService
	private repository: CaseStudyRepository
	private validator: CaseStudyValidator
	private config: CaseStudyModuleConfig

	constructor(config?: Partial<CaseStudyModuleConfig>) {
		this.config = {
			storagePath: 'content/case-studies',
			imagePath: 'static/images/case-studies',
			maxDescriptionLength: 500,
			enableCategories: true,
			enableIndustries: true,
			enableTechnologies: true,
			enableResults: true,
			defaultDuration: '3 months',
			...config
		}

		this.repository = new CaseStudyRepository(this.config.storagePath)
		this.validator = new CaseStudyValidator(this.config)
		this.service = new CaseStudyService(this.repository, this.validator, this.config)
	}

	/**
	 * Get all case studies with filtering and pagination
	 */
	async getCaseStudies(options?: {
		page?: number
		limit?: number
		industry?: string
		client?: string
		technology?: string
		featured?: boolean
		status?: 'draft' | 'published' | 'archived'
		sortBy?: 'publishedAt' | 'createdAt' | 'updatedAt' | 'title' | 'duration'
		sortOrder?: 'asc' | 'desc'
	}) {
		return this.service.getCaseStudies(options)
	}

	/**
	 * Get a single case study by ID or slug
	 */
	async getCaseStudy(identifier: string, bySlug: boolean = false) {
		return this.service.getCaseStudy(identifier, bySlug)
	}

	/**
	 * Create a new case study
	 */
	async createCaseStudy(studyData: CreateCaseStudyRequest) {
		return this.service.createCaseStudy(studyData)
	}

	/**
	 * Update an existing case study
	 */
	async updateCaseStudy(id: string, updateData: UpdateCaseStudyRequest) {
		return this.service.updateCaseStudy(id, updateData)
	}

	/**
	 * Delete a case study
	 */
	async deleteCaseStudy(id: string, permanent: boolean = false) {
		return this.service.deleteCaseStudy(id, permanent)
	}

	/**
	 * Get case study industries
	 */
	async getIndustries() {
		return this.service.getIndustries()
	}

	/**
	 * Get case study technologies
	 */
	async getTechnologies() {
		return this.service.getTechnologies()
	}

	/**
	 * Get case study statistics
	 */
	async getStats() {
		return this.service.getStats()
	}

	/**
	 * Search case studies
	 */
	async search(query: string, options?: {
		limit?: number
		fields?: ('title' | 'client' | 'challenge' | 'solution' | 'results' | 'technologies')[]
		fuzzy?: boolean
	}) {
		return this.service.search(query, options)
	}

	/**
	 * Get related case studies
	 */
	async getRelatedCaseStudies(studyId: string, options?: {
		limit?: number
		byIndustry?: boolean
		byTechnology?: boolean
		byClient?: boolean
	}) {
		return this.service.getRelatedCaseStudies(studyId, options)
	}

	/**
	 * Get featured case studies
	 */
	async getFeaturedCaseStudies(options?: {
		limit?: number
		industry?: string
	}) {
		return this.service.getFeaturedCaseStudies(options)
	}

	/**
	 * Get recent case studies
	 */
	async getRecentCaseStudies(options?: {
		limit?: number
		days?: number
	}) {
		return this.service.getRecentCaseStudies(options)
	}

	/**
	 * Get case studies by industry
	 */
	async getCaseStudiesByIndustry(industry: string, options?: {
		page?: number
		limit?: number
		status?: 'draft' | 'published' | 'archived'
	}) {
		return this.service.getCaseStudiesByIndustry(industry, options)
	}

	/**
	 * Get case studies by client
	 */
	async getCaseStudiesByClient(client: string, options?: {
		page?: number
		limit?: number
		status?: 'draft' | 'published' | 'archived'
	}) {
		return this.service.getCaseStudiesByClient(client, options)
	}

	/**
	 * Get case studies by technology
	 */
	async getCaseStudiesByTechnology(technology: string, options?: {
		page?: number
		limit?: number
		status?: 'draft' | 'published' | 'archived'
	}) {
		return this.service.getCaseStudiesByTechnology(technology, options)
	}

	/**
	 * Publish a draft case study
	 */
	async publishCaseStudy(id: string) {
		return this.service.publishCaseStudy(id)
	}

	/**
	 * Unpublish a case study (move to draft)
	 */
	async unpublishCaseStudy(id: string) {
		return this.service.unpublishCaseStudy(id)
	}

	/**
	 * Archive a case study
	 */
	async archiveCaseStudy(id: string) {
		return this.service.archiveCaseStudy(id)
	}

	/**
	 * Validate case study data
	 */
	validate(studyData: Partial<CaseStudy>) {
		return this.validator.validate(studyData)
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
	updateConfig(newConfig: Partial<CaseStudyModuleConfig>) {
		this.config = { ...this.config, ...newConfig }
	}
}