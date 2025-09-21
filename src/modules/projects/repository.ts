import { existsSync, mkdirSync, readFileSync, writeFileSync, unlinkSync, readdirSync, statSync } from 'node:fs'
import { join, dirname } from 'node:path'
import type { Project, CreateProjectRequest, UpdateProjectRequest } from '../../types/models.js'
import type {
	ProjectFilters,
	ProjectStats,
	ProjectSearchOptions,
	ProjectRelatedOptions
} from './types.js'

export class ProjectRepository {
	private storagePath: string

	constructor(storagePath: string) {
		this.storagePath = storagePath
		this.ensureStorageDirectory()
	}

	/**
	 * Find all projects with filtering and pagination
	 */
	async findAll(options: ProjectFilters = {}): Promise<{
		projects: Project[]
		total: number
		page: number
		limit: number
		hasNext: boolean
	}> {
		const {
			page = 1,
			limit = 10,
			category,
			technology,
			status,
			featured,
			client,
			sortBy = 'publishedAt',
			sortOrder = 'desc',
			dateFrom,
			dateTo
		} = options

		let projects = await this.loadAllProjects()

		// Apply filters
		if (category) {
			projects = projects.filter(project => project.category.toLowerCase() === category.toLowerCase())
		}

		if (technology) {
			projects = projects.filter(project =>
				project.technologies.some(tech => tech.toLowerCase().includes(technology.toLowerCase()))
			)
		}

		if (status) {
			projects = projects.filter(project => project.status === status)
		}

		if (featured !== undefined) {
			projects = projects.filter(project => project.featured === featured)
		}

		if (client) {
			projects = projects.filter(project => project.client?.toLowerCase().includes(client.toLowerCase()))
		}

		if (dateFrom) {
			projects = projects.filter(project => {
				const projectDate = project.startDate || project.publishedAt || project.createdAt
				return projectDate >= dateFrom!
			})
		}

		if (dateTo) {
			projects = projects.filter(project => {
				const projectDate = project.endDate || project.publishedAt || project.createdAt
				return projectDate <= dateTo!
			})
		}

		// Sort projects
		projects.sort((a, b) => {
			let aValue: any, bValue: any

			switch (sortBy) {
				case 'title':
					aValue = a.title.toLowerCase()
					bValue = b.title.toLowerCase()
					break
				case 'startDate':
					aValue = a.startDate?.getTime() || 0
					bValue = b.startDate?.getTime() || 0
					break
				case 'endDate':
					aValue = a.endDate?.getTime() || 0
					bValue = b.endDate?.getTime() || 0
					break
				case 'createdAt':
					aValue = a.createdAt.getTime()
					bValue = b.createdAt.getTime()
					break
				case 'updatedAt':
					aValue = a.updatedAt.getTime()
					bValue = b.updatedAt.getTime()
					break
				case 'publishedAt':
				default:
					aValue = a.publishedAt.getTime()
					bValue = b.publishedAt.getTime()
			}

			if (sortOrder === 'asc') {
				return aValue < bValue ? -1 : aValue > bValue ? 1 : 0
			} else {
				return aValue > bValue ? -1 : aValue < bValue ? 1 : 0
			}
		})

		// Apply pagination
		const total = projects.length
		const startIndex = (page - 1) * limit
		const endIndex = startIndex + limit
		const paginatedProjects = projects.slice(startIndex, endIndex)

		return {
			projects: paginatedProjects,
			total,
			page,
			limit,
			hasNext: endIndex < total
		}
	}

	/**
	 * Find a project by ID
	 */
	async findById(id: string): Promise<Project | null> {
		const projects = await this.loadAllProjects()
		return projects.find(project => project.id === id) || null
	}

	/**
	 * Find a project by slug
	 */
	async findBySlug(slug: string): Promise<Project | null> {
		const projects = await this.loadAllProjects()
		return projects.find(project => project.slug === slug) || null
	}

	/**
	 * Create a new project
	 */
	async create(project: Project): Promise<Project> {
		const projects = await this.loadAllProjects()

		// Check for duplicate slug
		if (projects.some(p => p.slug === project.slug)) {
			throw new Error(`Project with slug "${project.slug}" already exists`)
		}

		projects.push(project)
		await this.saveAllProjects(projects)

		return project
	}

	/**
	 * Update an existing project
	 */
	async update(id: string, updateData: Partial<UpdateProjectRequest>): Promise<Project> {
		const projects = await this.loadAllProjects()
		const projectIndex = projects.findIndex(project => project.id === id)

		if (projectIndex === -1) {
			throw new Error('Project not found')
		}

		const existingProject = projects[projectIndex]
		const updatedProject = {
			...existingProject,
			...updateData,
			updatedAt: new Date()
		}

		// Check for slug conflict if slug is being updated
		if (updateData.slug && updateData.slug !== existingProject.slug) {
			const slugConflict = projects.find(p => p.id !== id && p.slug === updateData.slug)
			if (slugConflict) {
				throw new Error(`Project with slug "${updateData.slug}" already exists`)
			}
		}

		projects[projectIndex] = updatedProject
		await this.saveAllProjects(projects)

		return updatedProject
	}

	/**
	 * Delete a project
	 */
	async delete(id: string): Promise<void> {
		const projects = await this.loadAllProjects()
		const filteredProjects = projects.filter(project => project.id !== id)

		if (filteredProjects.length === projects.length) {
			throw new Error('Project not found')
		}

		await this.saveAllProjects(filteredProjects)
	}

	/**
	 * Get all categories
	 */
	async getCategories(): Promise<Array<{ name: string; count: number }>> {
		const projects = await this.loadAllProjects()
		const categoryMap = new Map<string, number>()

		projects.forEach(project => {
			const count = categoryMap.get(project.category) || 0
			categoryMap.set(project.category, count + 1)
		})

		return Array.from(categoryMap.entries()).map(([name, count]) => ({ name, count }))
	}

	/**
	 * Get all technologies
	 */
	async getTechnologies(): Promise<Array<{ name: string; count: number }>> {
		const projects = await this.loadAllProjects()
		const techMap = new Map<string, number>()

		projects.forEach(project => {
			project.technologies.forEach(tech => {
				const count = techMap.get(tech) || 0
				techMap.set(tech, count + 1)
			})
		})

		return Array.from(techMap.entries()).map(([name, count]) => ({ name, count }))
	}

	/**
	 * Get all clients
	 */
	async getClients(): Promise<Array<{ name: string; count: number }>> {
		const projects = await this.loadAllProjects()
		const clientMap = new Map<string, number>()

		projects.forEach(project => {
			if (project.client) {
				const count = clientMap.get(project.client) || 0
				clientMap.set(project.client, count + 1)
			}
		})

		return Array.from(clientMap.entries()).map(([name, count]) => ({ name, count }))
	}

	/**
	 * Get project statistics
	 */
	async getStats(): Promise<ProjectStats> {
		const projects = await this.loadAllProjects()
		const now = new Date()
		const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
		const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000)
		const monthAgo = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000)

		const stats: ProjectStats = {
			total: projects.length,
			planning: projects.filter(p => p.status === 'planning').length,
			inProgress: projects.filter(p => p.status === 'in-progress').length,
			completed: projects.filter(p => p.status === 'completed').length,
			onHold: projects.filter(p => p.status === 'on-hold').length,
			cancelled: projects.filter(p => p.status === 'cancelled').length,
			featured: projects.filter(p => p.featured).length,
			categories: {},
			technologies: {},
			clients: {},
			thisMonth: 0,
			thisWeek: 0,
			today: 0
		}

		// Calculate categories
		projects.forEach(project => {
			stats.categories[project.category] = (stats.categories[project.category] || 0) + 1
		})

		// Calculate technologies
		projects.forEach(project => {
			project.technologies.forEach(tech => {
				stats.technologies[tech] = (stats.technologies[tech] || 0) + 1
			})
		})

		// Calculate clients
		projects.forEach(project => {
			if (project.client) {
				stats.clients[project.client] = (stats.clients[project.client] || 0) + 1
			}
		})

		// Calculate time-based stats
		projects.forEach(project => {
			const projectDate = project.startDate || project.publishedAt || project.createdAt

			if (projectDate >= today) {
				stats.today++
			}
			if (projectDate >= weekAgo) {
				stats.thisWeek++
			}
			if (projectDate >= monthAgo) {
				stats.thisMonth++
			}
		})

		return stats
	}

	/**
	 * Search projects
	 */
	async search(query: string, options: ProjectSearchOptions = {}): Promise<Project[]> {
		const { fields = ['title', 'description', 'overview', 'features', 'technologies'], fuzzy = true, limit = 10 } = options
		const projects = await this.loadAllProjects()
		const searchLower = query.toLowerCase()
		const results: Project[] = []

		for (const project of projects) {
			let score = 0

			// Title search (highest weight)
			if (fields.includes('title') && project.title.toLowerCase().includes(searchLower)) {
				score += 10
			}

			// Description search (high weight)
			if (fields.includes('description') && project.description.toLowerCase().includes(searchLower)) {
				score += 8
			}

			// Overview search (medium weight)
			if (fields.includes('overview') && project.overview.toLowerCase().includes(searchLower)) {
				score += 5
			}

			// Features search (medium weight)
			if (fields.includes('features')) {
				project.features.forEach(feature => {
					if (feature.title.toLowerCase().includes(searchLower) ||
						feature.description.toLowerCase().includes(searchLower)) {
						score += 3
					}
				})
			}

			// Technologies search (low weight)
			if (fields.includes('technologies')) {
				project.technologies.forEach(tech => {
					if (tech.toLowerCase().includes(searchLower)) {
						score += 2
					}
				})
			}

			// Category search (low weight)
			if (project.category.toLowerCase().includes(searchLower)) {
				score += 1
			}

			// Client search (low weight)
			if (project.client && project.client.toLowerCase().includes(searchLower)) {
				score += 1
			}

			if (score > 0) {
				results.push({ ...project, relevanceScore: score })
			}
		}

		// Sort by relevance score and limit results
		return results
			.sort((a, b) => (b as any).relevanceScore - (a as any).relevanceScore)
			.slice(0, limit)
	}

	/**
	 * Find related projects
	 */
	async findRelated(project: Project, options: ProjectRelatedOptions = {}): Promise<Project[]> {
		const { byCategory = true, byTechnology = true, byClient = false, byStatus = false, limit = 5, minScore = 1 } = options
		const allProjects = await this.loadAllProjects()
		const relatedProjects: Array<{ project: Project; score: number }> = []

		for (const candidateProject of allProjects) {
			// Skip the same project
			if (candidateProject.id === project.id) {
				continue
			}

			let score = 0

			// Score by category
			if (byCategory && candidateProject.category === project.category) {
				score += 3
			}

			// Score by technologies
			if (byTechnology) {
				const commonTechs = candidateProject.technologies.filter(tech => project.technologies.includes(tech))
				score += commonTechs.length * 2
			}

			// Score by client
			if (byClient && candidateProject.client === project.client) {
				score += 2
			}

			// Score by status
			if (byStatus && candidateProject.status === project.status) {
				score += 1
			}

			if (score >= minScore) {
				relatedProjects.push({ project: candidateProject, score })
			}
		}

		// Sort by score and limit results
		return relatedProjects
			.sort((a, b) => b.score - a.score)
			.slice(0, limit)
			.map(item => item.project)
	}

	/**
	 * Private helper methods
	 */
	private ensureStorageDirectory(): void {
		if (!existsSync(this.storagePath)) {
			mkdirSync(this.storagePath, { recursive: true })
		}
	}

	private async loadAllProjects(): Promise<Project[]> {
		const filePath = join(this.storagePath, 'projects.json')

		if (!existsSync(filePath)) {
			return []
		}

		try {
			const content = readFileSync(filePath, 'utf-8')
			const data = JSON.parse(content)
			return data.map((project: any) => ({
				...project,
				createdAt: new Date(project.createdAt),
				updatedAt: new Date(project.updatedAt),
				publishedAt: new Date(project.publishedAt),
				startDate: project.startDate ? new Date(project.startDate) : undefined,
				endDate: project.endDate ? new Date(project.endDate) : undefined,
				features: project.features.map((feature: any) => ({
					...feature,
					completedAt: feature.completedAt ? new Date(feature.completedAt) : undefined
				})),
				timeline: project.timeline?.map((item: any) => ({
					...item,
					date: new Date(item.date)
				}))
			}))
		} catch (error) {
			console.error('Error loading projects:', error)
			return []
		}
	}

	private async saveAllProjects(projects: Project[]): Promise<void> {
		const filePath = join(this.storagePath, 'projects.json')
		const content = JSON.stringify(projects, null, 2)
		writeFileSync(filePath, content, 'utf-8')
	}
}