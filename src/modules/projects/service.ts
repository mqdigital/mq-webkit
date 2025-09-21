import { ProjectRepository } from './repository.js'
import { ProjectValidator } from './validator.js'
import type { Project, CreateProjectRequest, UpdateProjectRequest } from '../../types/models.js'
import type {
	ProjectModuleConfig,
	ProjectFilters,
	ProjectStats,
	ProjectSearchOptions,
	ProjectRelatedOptions,
	ProjectFeature,
	ProjectTimeline,
	ProjectTeam,
	ProjectRepository as ProjectRepo,
	ProjectDocumentation
} from './types.js'

export class ProjectService {
	constructor(
		private repository: ProjectRepository,
		private validator: ProjectValidator,
		private config: ProjectModuleConfig
	) {}

	/**
	 * Get all projects with filtering and pagination
	 */
	async getProjects(options: ProjectFilters = {}) {
		return this.repository.findAll(options)
	}

	/**
	 * Get a single project by ID or slug
	 */
	async getProject(identifier: string, bySlug: boolean = false) {
		if (bySlug) {
			return this.repository.findBySlug(identifier)
		}
		return this.repository.findById(identifier)
	}

	/**
	 * Create a new project
	 */
	async createProject(projectData: CreateProjectRequest) {
		const validation = this.validator.validateCreate(projectData)
		if (!validation.isValid) {
			throw new Error(`Validation failed: ${validation.errors.join(', ')}`)
		}

		// Generate slug if not provided
		const slug = projectData.slug || this.validator.generateSlug(projectData.title)

		const project: Project = {
			id: this.generateId(),
			slug,
			title: projectData.title,
			description: projectData.description,
			overview: projectData.overview,
			category: projectData.category,
			technologies: projectData.technologies,
			features: projectData.features || [],
			status: projectData.status || this.config.defaultStatus,
			startDate: projectData.startDate,
			endDate: projectData.endDate,
			client: projectData.client,
			budget: projectData.budget,
			repository: projectData.repository,
			documentation: projectData.documentation || [],
			team: projectData.team || [],
			timeline: projectData.timeline || [],
			featured: projectData.featured || false,
			image: projectData.image || '',
			images: projectData.images || [],
			tags: projectData.tags || [],
			demoUrl: projectData.demoUrl,
			testUrl: projectData.testUrl,
			publishedAt: new Date(),
			updatedAt: new Date(),
			createdAt: new Date()
		}

		return this.repository.create(project)
	}

	/**
	 * Update an existing project
	 */
	async updateProject(id: string, updateData: UpdateProjectRequest) {
		const existingProject = await this.getProject(id)
		if (!existingProject) {
			throw new Error('Project not found')
		}

		const validation = this.validator.validateUpdate(updateData)
		if (!validation.isValid) {
			throw new Error(`Validation failed: ${validation.errors.join(', ')}`)
		}

		// Generate new slug if title changed and slug not provided
		let slug = existingProject.slug
		if (updateData.title && updateData.title !== existingProject.title && !updateData.slug) {
			slug = this.validator.generateSlug(updateData.title)
		} else if (updateData.slug) {
			slug = updateData.slug
		}

		const updatedProject: Partial<Project> = {
			...updateData,
			slug,
			updatedAt: new Date()
		}

		return this.repository.update(id, updatedProject)
	}

	/**
	 * Delete a project
	 */
	async deleteProject(id: string, permanent: boolean = false) {
		if (permanent) {
			return this.repository.delete(id)
		} else {
			// Soft delete by moving to cancelled status
			return this.repository.update(id, { status: 'cancelled', updatedAt: new Date() })
		}
	}

	/**
	 * Get project categories
	 */
	async getCategories() {
		return this.repository.getCategories()
	}

	/**
	 * Get project technologies
	 */
	async getTechnologies() {
		return this.repository.getTechnologies()
	}

	/**
	 * Get project statistics
	 */
	async getStats(): Promise<ProjectStats> {
		return this.repository.getStats()
	}

	/**
	 * Search projects
	 */
	async search(query: string, options: ProjectSearchOptions = {}) {
		return this.repository.search(query, options)
	}

	/**
	 * Get related projects
	 */
	async getRelatedProjects(projectId: string, options: ProjectRelatedOptions = {}) {
		const project = await this.getProject(projectId)
		if (!project) {
			throw new Error('Project not found')
		}

		return this.repository.findRelated(project, options)
	}

	/**
	 * Get featured projects
	 */
	async getFeaturedProjects(options: { limit?: number; category?: string; technology?: string } = {}) {
		return this.getProjects({
			...options,
			featured: true,
			status: 'completed'
		})
	}

	/**
	 * Get recent projects
	 */
	async getRecentProjects(options: { limit?: number; days?: number } = {}) {
		const dateFrom = options.days ? new Date(Date.now() - options.days * 24 * 60 * 60 * 1000) : undefined

		return this.getProjects({
			...options,
			dateFrom,
			sortBy: 'publishedAt',
			sortOrder: 'desc'
		})
	}

	/**
	 * Get projects by category
	 */
	async getProjectsByCategory(category: string, options: Omit<ProjectFilters, 'category'> = {}) {
		return this.getProjects({ ...options, category })
	}

	/**
	 * Get projects by technology
	 */
	async getProjectsByTechnology(technology: string, options: Omit<ProjectFilters, 'technology'> = {}) {
		return this.getProjects({ ...options, technology })
	}

	/**
	 * Get projects by client
	 */
	async getProjectsByClient(client: string, options: Omit<ProjectFilters, 'client'> = {}) {
		return this.getProjects({ ...options, client })
	}

	/**
	 * Get projects by status
	 */
	async getProjectsByStatus(status: 'planning' | 'in-progress' | 'completed' | 'on-hold' | 'cancelled', options: Omit<ProjectFilters, 'status'> = {}) {
		return this.getProjects({ ...options, status })
	}

	/**
	 * Update project status
	 */
	async updateProjectStatus(id: string, status: 'planning' | 'in-progress' | 'completed' | 'on-hold' | 'cancelled') {
		const updateData: Partial<Project> = { status, updatedAt: new Date() }

		// Set end date when project is completed
		if (status === 'completed') {
			updateData.endDate = new Date()
		}

		return this.repository.update(id, updateData)
	}

	/**
	 * Archive a project
	 */
	async archiveProject(id: string) {
		return this.repository.update(id, { status: 'on-hold', updatedAt: new Date() })
	}

	/**
	 * Get project timeline
	 */
	async getProjectTimeline(projectId: string): Promise<ProjectTimeline[]> {
		const project = await this.getProject(projectId)
		if (!project) {
			throw new Error('Project not found')
		}

		return project.timeline || []
	}

	/**
	 * Get project team
	 */
	async getProjectTeam(projectId: string): Promise<ProjectTeam[]> {
		const project = await this.getProject(projectId)
		if (!project) {
			throw new Error('Project not found')
		}

		return project.team || []
	}

	/**
	 * Get project features
	 */
	async getProjectFeatures(projectId: string): Promise<ProjectFeature[]> {
		const project = await this.getProject(projectId)
		if (!project) {
			throw new Error('Project not found')
		}

		return project.features || []
	}

	/**
	 * Get project documentation
	 */
	async getProjectDocumentation(projectId: string): Promise<ProjectDocumentation[]> {
		const project = await this.getProject(projectId)
		if (!project) {
			throw new Error('Project not found')
		}

		return project.documentation || []
	}

	/**
	 * Get project repository info
	 */
	async getProjectRepository(projectId: string): Promise<ProjectRepo | null> {
		const project = await this.getProject(projectId)
		if (!project) {
			throw new Error('Project not found')
		}

		return project.repository || null
	}

	/**
	 * Add timeline event to project
	 */
	async addTimelineEvent(projectId: string, event: Omit<ProjectTimeline, 'id'>): Promise<Project> {
		const project = await this.getProject(projectId)
		if (!project) {
			throw new Error('Project not found')
		}

		const timeline = project.timeline || []
		timeline.push({
			...event,
			id: this.generateId()
		})

		return this.repository.update(projectId, { timeline, updatedAt: new Date() })
	}

	/**
	 * Add team member to project
	 */
	async addTeamMember(projectId: string, member: Omit<ProjectTeam, 'id'>): Promise<Project> {
		const project = await this.getProject(projectId)
		if (!project) {
			throw new Error('Project not found')
		}

		const team = project.team || []
		team.push({
			...member,
			id: this.generateId()
		})

		return this.repository.update(projectId, { team, updatedAt: new Date() })
	}

	/**
	 * Update feature status
	 */
	async updateFeatureStatus(projectId: string, featureId: string, status: 'planned' | 'in-progress' | 'completed' | 'deferred'): Promise<Project> {
		const project = await this.getProject(projectId)
		if (!project) {
			throw new Error('Project not found')
		}

		const features = project.features || []
		const featureIndex = features.findIndex(f => f.id === featureId)

		if (featureIndex === -1) {
			throw new Error('Feature not found')
		}

		features[featureIndex] = {
			...features[featureIndex],
			status,
			completedAt: status === 'completed' ? new Date() : undefined
		}

		return this.repository.update(projectId, { features, updatedAt: new Date() })
	}

	/**
	 * Get popular projects (by views or engagement)
	 */
	async getPopularProjects(options: { limit?: number; period?: 'week' | 'month' | 'year' | 'all' } = {}) {
		// For now, we'll use a simple approach based on published date
		// In a real implementation, this would use view counts or engagement metrics
		return this.getProjects({
			...options,
			status: 'completed',
			sortBy: 'publishedAt',
			sortOrder: 'desc'
		})
	}

	/**
	 * Get project analytics (mock implementation)
	 */
	async getAnalytics() {
		// Mock analytics data for now
		return {
			totalViews: 67890,
			uniqueViews: 45230,
			averageStars: 45.2,
			forks: 1234,
			contributors: 89,
			popularProjects: [
				{ id: 'project-1', title: 'E-commerce Platform', stars: 245, forks: 67, views: 5430 },
				{ id: 'project-2', title: 'Mobile Banking App', stars: 189, forks: 45, views: 3890 },
				{ id: 'project-3', title: 'Dashboard Analytics', stars: 156, forks: 32, views: 2670 }
			],
			technologyPerformance: {
				'React': { projects: 24, stars: 2450, forks: 567 },
				'Node.js': { projects: 18, stars: 1890, forks: 432 },
				'Python': { projects: 15, stars: 1560, forks: 345 }
			},
			categoryPerformance: {
				'Web Application': { projects: 20, stars: 2100, forks: 480 },
				'Mobile App': { projects: 12, stars: 1560, forks: 320 },
				'Desktop Application': { projects: 8, stars: 980, forks: 210 }
			}
		}
	}

	/**
	 * Generate project backup
	 */
	async generateBackup() {
		const projects = await this.getProjects()
		const stats = await this.getStats()

		return {
			version: '1.0.0',
			createdAt: new Date(),
			projects: projects.projects,
			settings: this.config,
			stats
		}
	}

	/**
	 * Restore projects from backup
	 */
	async restoreFromBackup(backup: any) {
		// Validate backup structure
		if (!backup.version || !backup.projects || !backup.settings) {
			throw new Error('Invalid backup format')
		}

		// Restore projects
		for (const projectData of backup.projects) {
			const existingProject = await this.getProject(projectData.id)
			if (existingProject) {
				await this.updateProject(projectData.id, projectData)
			} else {
				await this.createProject(projectData)
			}
		}

		return {
			message: `Successfully restored ${backup.projects.length} projects`,
			stats: await this.getStats()
		}
	}

	/**
	 * Helper methods
	 */
	private generateId(): string {
		return `project_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
	}

	/**
	 * Generate summary text from description
	 */
	generateSummary(description: string, maxLength: number = 150): string {
		const plainText = description.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim()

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
	 * Validate project data for publishing
	 */
	validateForPublishing(projectData: Partial<Project>): { isValid: boolean; errors: string[] } {
		const errors: string[] = []

		// Check required fields for publishing
		if (!projectData.title) errors.push('Title is required for publishing')
		if (!projectData.description) errors.push('Description is required for publishing')
		if (!projectData.overview) errors.push('Overview is required for publishing')
		if (!projectData.technologies || projectData.technologies.length === 0) {
			errors.push('At least one technology is required for publishing')
		}

		// Check image requirements
		if (!projectData.image || projectData.image.length === 0) {
			errors.push('Featured image is required for publishing')
		}

		// Check if project is completed (recommended for publishing)
		if (projectData.status !== 'completed') {
			errors.push('Project should be completed before publishing')
		}

		return {
			isValid: errors.length === 0,
			errors
		}
	}

	/**
	 * Get projects by date range
	 */
	async getProjectsByDateRange(startDate: Date, endDate: Date, options: Omit<ProjectFilters, 'dateFrom' | 'dateTo'> = {}) {
		return this.getProjects({
			...options,
			dateFrom: startDate,
			dateTo: endDate,
			sortBy: 'startDate',
			sortOrder: 'desc'
		})
	}

	/**
	 * Get project progress
	 */
	async getProjectProgress(projectId: string): Promise<{ completed: number; total: number; percentage: number }> {
		const project = await this.getProject(projectId)
		if (!project) {
			throw new Error('Project not found')
		}

		const features = project.features || []
		const total = features.length
		const completed = features.filter(f => f.status === 'completed').length
		const percentage = total > 0 ? Math.round((completed / total) * 100) : 0

		return { completed, total, percentage }
	}
}