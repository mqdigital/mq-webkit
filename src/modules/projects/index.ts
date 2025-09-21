import { ProjectService } from './service.js'
import { ProjectRepository } from './repository.js'
import { ProjectValidator } from './validator.js'
import type { Project, CreateProjectRequest, UpdateProjectRequest } from '../../types/models.js'
import type { ProjectModuleConfig } from './types.js'

export class ProjectModule {
	private service: ProjectService
	private repository: ProjectRepository
	private validator: ProjectValidator
	private config: ProjectModuleConfig

	constructor(config?: Partial<ProjectModuleConfig>) {
		this.config = {
			storagePath: 'content/projects',
			imagePath: 'static/images/projects',
			maxDescriptionLength: 500,
			maxOverviewLength: 1000,
			enableCategories: true,
			enableTechnologies: true,
			enableFeatures: true,
			enableRepository: true,
			enableDocumentation: true,
			defaultStatus: 'planning',
			...config
		}

		this.repository = new ProjectRepository(this.config.storagePath)
		this.validator = new ProjectValidator(this.config)
		this.service = new ProjectService(this.repository, this.validator, this.config)
	}

	/**
	 * Get all projects with filtering and pagination
	 */
	async getProjects(options?: {
		page?: number
		limit?: number
		category?: string
		technology?: string
		status?: 'planning' | 'in-progress' | 'completed' | 'on-hold' | 'cancelled'
		featured?: boolean
		client?: string
		sortBy?: 'publishedAt' | 'createdAt' | 'updatedAt' | 'title' | 'startDate' | 'endDate'
		sortOrder?: 'asc' | 'desc'
		dateFrom?: Date
		dateTo?: Date
	}) {
		return this.service.getProjects(options)
	}

	/**
	 * Get a single project by ID or slug
	 */
	async getProject(identifier: string, bySlug: boolean = false) {
		return this.service.getProject(identifier, bySlug)
	}

	/**
	 * Create a new project
	 */
	async createProject(projectData: CreateProjectRequest) {
		return this.service.createProject(projectData)
	}

	/**
	 * Update an existing project
	 */
	async updateProject(id: string, updateData: UpdateProjectRequest) {
		return this.service.updateProject(id, updateData)
	}

	/**
	 * Delete a project
	 */
	async deleteProject(id: string, permanent: boolean = false) {
		return this.service.deleteProject(id, permanent)
	}

	/**
	 * Get project categories
	 */
	async getCategories() {
		return this.service.getCategories()
	}

	/**
	 * Get project technologies
	 */
	async getTechnologies() {
		return this.service.getTechnologies()
	}

	/**
	 * Get project statistics
	 */
	async getStats() {
		return this.service.getStats()
	}

	/**
	 * Search projects
	 */
	async search(query: string, options?: {
		limit?: number
		fields?: ('title' | 'description' | 'overview' | 'features' | 'technologies')[]
		fuzzy?: boolean
		threshold?: number
	}) {
		return this.service.search(query, options)
	}

	/**
	 * Get related projects
	 */
	async getRelatedProjects(projectId: string, options?: {
		limit?: number
		byCategory?: boolean
		byTechnology?: boolean
		byClient?: boolean
		byStatus?: boolean
		minScore?: number
	}) {
		return this.service.getRelatedProjects(projectId, options)
	}

	/**
	 * Get featured projects
	 */
	async getFeaturedProjects(options?: {
		limit?: number
		category?: string
		technology?: string
	}) {
		return this.service.getFeaturedProjects(options)
	}

	/**
	 * Get recent projects
	 */
	async getRecentProjects(options?: {
		limit?: number
		days?: number
	}) {
		return this.service.getRecentProjects(options)
	}

	/**
	 * Get projects by category
	 */
	async getProjectsByCategory(category: string, options?: {
		page?: number
		limit?: number
		status?: 'planning' | 'in-progress' | 'completed' | 'on-hold' | 'cancelled'
	}) {
		return this.service.getProjectsByCategory(category, options)
	}

	/**
	 * Get projects by technology
	 */
	async getProjectsByTechnology(technology: string, options?: {
		page?: number
		limit?: number
		status?: 'planning' | 'in-progress' | 'completed' | 'on-hold' | 'cancelled'
	}) {
		return this.service.getProjectsByTechnology(technology, options)
	}

	/**
	 * Get projects by client
	 */
	async getProjectsByClient(client: string, options?: {
		page?: number
		limit?: number
		status?: 'planning' | 'in-progress' | 'completed' | 'on-hold' | 'cancelled'
	}) {
		return this.service.getProjectsByClient(client, options)
	}

	/**
	 * Get projects by status
	 */
	async getProjectsByStatus(status: 'planning' | 'in-progress' | 'completed' | 'on-hold' | 'cancelled', options?: {
		page?: number
		limit?: number
		category?: string
	}) {
		return this.service.getProjectsByStatus(status, options)
	}

	/**
	 * Update project status
	 */
	async updateProjectStatus(id: string, status: 'planning' | 'in-progress' | 'completed' | 'on-hold' | 'cancelled') {
		return this.service.updateProjectStatus(id, status)
	}

	/**
	 * Archive a project
	 */
	async archiveProject(id: string) {
		return this.service.archiveProject(id)
	}

	/**
	 * Validate project data
	 */
	validate(projectData: Partial<Project>) {
		return this.validator.validate(projectData)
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
	updateConfig(newConfig: Partial<ProjectModuleConfig>) {
		this.config = { ...this.config, ...newConfig }
	}

	/**
	 * Get project timeline
	 */
	async getProjectTimeline(projectId: string) {
		return this.service.getProjectTimeline(projectId)
	}

	/**
	 * Get project team
	 */
	async getProjectTeam(projectId: string) {
		return this.service.getProjectTeam(projectId)
	}

	/**
	 * Get project features
	 */
	async getProjectFeatures(projectId: string) {
		return this.service.getProjectFeatures(projectId)
	}

	/**
	 * Get project documentation
	 */
	async getProjectDocumentation(projectId: string) {
		return this.service.getProjectDocumentation(projectId)
	}

	/**
	 * Get project repository info
	 */
	async getProjectRepository(projectId: string) {
		return this.service.getProjectRepository(projectId)
	}

	/**
	 * Get project analytics
	 */
	async getAnalytics() {
		return this.service.getAnalytics()
	}

	/**
	 * Generate project backup
	 */
	async generateBackup() {
		return this.service.generateBackup()
	}

	/**
	 * Restore projects from backup
	 */
	async restoreFromBackup(backup: any) {
		return this.service.restoreFromBackup(backup)
	}
}