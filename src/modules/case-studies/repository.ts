import { existsSync, mkdirSync, readFileSync, writeFileSync, unlinkSync, readdirSync, statSync } from 'node:fs'
import { join, dirname } from 'node:path'
import type { CaseStudy, CreateCaseStudyRequest, UpdateCaseStudyRequest } from '../../types/models.js'
import type {
	CaseStudyFilters,
	CaseStudyStats,
	CaseStudySearchOptions,
	CaseStudyRelatedOptions
} from './types.js'

export class CaseStudyRepository {
	private storagePath: string

	constructor(storagePath: string) {
		this.storagePath = storagePath
		this.ensureStorageDirectory()
	}

	/**
	 * Find all case studies with filtering and pagination
	 */
	async findAll(options: CaseStudyFilters = {}): Promise<{
		caseStudies: CaseStudy[]
		total: number
		page: number
		limit: number
		hasNext: boolean
	}> {
		const {
			page = 1,
			limit = 10,
			industry,
			client,
			technology,
			status,
			featured,
			category,
			sortBy = 'publishedAt',
			sortOrder = 'desc',
			dateFrom,
			dateTo
		} = options

		let caseStudies = await this.loadAllCaseStudies()

		// Apply filters
		if (industry) {
			caseStudies = caseStudies.filter(study => study.industry.toLowerCase() === industry.toLowerCase())
		}

		if (client) {
			caseStudies = caseStudies.filter(study => study.client.toLowerCase().includes(client.toLowerCase()))
		}

		if (technology) {
			caseStudies = caseStudies.filter(study =>
				study.technologies.some(tech => tech.toLowerCase().includes(technology.toLowerCase()))
			)
		}

		if (status) {
			caseStudies = caseStudies.filter(study => study.status === status)
		}

		if (featured !== undefined) {
			caseStudies = caseStudies.filter(study => study.featured === featured)
		}

		if (category) {
			caseStudies = caseStudies.filter(study => study.category.toLowerCase() === category.toLowerCase())
		}

		if (dateFrom) {
			caseStudies = caseStudies.filter(study => {
				const studyDate = study.publishedAt || study.createdAt
				return studyDate >= dateFrom!
			})
		}

		if (dateTo) {
			caseStudies = caseStudies.filter(study => {
				const studyDate = study.publishedAt || study.createdAt
				return studyDate <= dateTo!
			})
		}

		// Sort case studies
		caseStudies.sort((a, b) => {
			let aValue: any, bValue: any

			switch (sortBy) {
				case 'title':
					aValue = a.title.toLowerCase()
					bValue = b.title.toLowerCase()
					break
				case 'client':
					aValue = a.client.toLowerCase()
					bValue = b.client.toLowerCase()
					break
				case 'duration':
					aValue = a.duration
					bValue = b.duration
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
					aValue = (a.publishedAt || a.createdAt).getTime()
					bValue = (b.publishedAt || b.createdAt).getTime()
			}

			if (sortOrder === 'asc') {
				return aValue < bValue ? -1 : aValue > bValue ? 1 : 0
			} else {
				return aValue > bValue ? -1 : aValue < bValue ? 1 : 0
			}
		})

		// Apply pagination
		const total = caseStudies.length
		const startIndex = (page - 1) * limit
		const endIndex = startIndex + limit
		const paginatedCaseStudies = caseStudies.slice(startIndex, endIndex)

		return {
			caseStudies: paginatedCaseStudies,
			total,
			page,
			limit,
			hasNext: endIndex < total
		}
	}

	/**
	 * Find a case study by ID
	 */
	async findById(id: string): Promise<CaseStudy | null> {
		const caseStudies = await this.loadAllCaseStudies()
		return caseStudies.find(study => study.id === id) || null
	}

	/**
	 * Find a case study by slug
	 */
	async findBySlug(slug: string): Promise<CaseStudy | null> {
		const caseStudies = await this.loadAllCaseStudies()
		return caseStudies.find(study => study.slug === slug) || null
	}

	/**
	 * Create a new case study
	 */
	async create(caseStudy: CaseStudy): Promise<CaseStudy> {
		const caseStudies = await this.loadAllCaseStudies()

		// Check for duplicate slug
		if (caseStudies.some(s => s.slug === caseStudy.slug)) {
			throw new Error(`Case study with slug "${caseStudy.slug}" already exists`)
		}

		caseStudies.push(caseStudy)
		await this.saveAllCaseStudies(caseStudies)

		return caseStudy
	}

	/**
	 * Update an existing case study
	 */
	async update(id: string, updateData: Partial<UpdateCaseStudyRequest>): Promise<CaseStudy> {
		const caseStudies = await this.loadAllCaseStudies()
		const studyIndex = caseStudies.findIndex(study => study.id === id)

		if (studyIndex === -1) {
			throw new Error('Case study not found')
		}

		const existingStudy = caseStudies[studyIndex]
		const updatedStudy = {
			...existingStudy,
			...updateData,
			updatedAt: new Date()
		}

		// Check for slug conflict if slug is being updated
		if (updateData.slug && updateData.slug !== existingStudy.slug) {
			const slugConflict = caseStudies.find(s => s.id !== id && s.slug === updateData.slug)
			if (slugConflict) {
				throw new Error(`Case study with slug "${updateData.slug}" already exists`)
			}
		}

		caseStudies[studyIndex] = updatedStudy
		await this.saveAllCaseStudies(caseStudies)

		return updatedStudy
	}

	/**
	 * Delete a case study
	 */
	async delete(id: string): Promise<void> {
		const caseStudies = await this.loadAllCaseStudies()
		const filteredCaseStudies = caseStudies.filter(study => study.id !== id)

		if (filteredCaseStudies.length === caseStudies.length) {
			throw new Error('Case study not found')
		}

		await this.saveAllCaseStudies(filteredCaseStudies)
	}

	/**
	 * Get all industries
	 */
	async getIndustries(): Promise<Array<{ name: string; count: number }>> {
		const caseStudies = await this.loadAllCaseStudies()
		const industryMap = new Map<string, number>()

		caseStudies.forEach(study => {
			const count = industryMap.get(study.industry) || 0
			industryMap.set(study.industry, count + 1)
		})

		return Array.from(industryMap.entries()).map(([name, count]) => ({ name, count }))
	}

	/**
	 * Get all technologies
	 */
	async getTechnologies(): Promise<Array<{ name: string; count: number }>> {
		const caseStudies = await this.loadAllCaseStudies()
		const techMap = new Map<string, number>()

		caseStudies.forEach(study => {
			study.technologies.forEach(tech => {
				const count = techMap.get(tech) || 0
				techMap.set(tech, count + 1)
			})
		})

		return Array.from(techMap.entries()).map(([name, count]) => ({ name, count }))
	}

	/**
	 * Get all categories
	 */
	async getCategories(): Promise<Array<{ name: string; count: number }>> {
		const caseStudies = await this.loadAllCaseStudies()
		const categoryMap = new Map<string, number>()

		caseStudies.forEach(study => {
			const count = categoryMap.get(study.category) || 0
			categoryMap.set(study.category, count + 1)
		})

		return Array.from(categoryMap.entries()).map(([name, count]) => ({ name, count }))
	}

	/**
	 * Get case study statistics
	 */
	async getStats(): Promise<CaseStudyStats> {
		const caseStudies = await this.loadAllCaseStudies()
		const now = new Date()
		const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
		const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000)
		const monthAgo = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000)

		const stats: CaseStudyStats = {
			total: caseStudies.length,
			published: caseStudies.filter(s => s.status === 'published').length,
			draft: caseStudies.filter(s => s.status === 'draft').length,
			archived: caseStudies.filter(s => s.status === 'archived').length,
			featured: caseStudies.filter(s => s.featured).length,
			industries: {},
			technologies: {},
			categories: {},
			thisMonth: 0,
			thisWeek: 0,
			today: 0
		}

		// Calculate industries
		caseStudies.forEach(study => {
			stats.industries[study.industry] = (stats.industries[study.industry] || 0) + 1
		})

		// Calculate technologies
		caseStudies.forEach(study => {
			study.technologies.forEach(tech => {
				stats.technologies[tech] = (stats.technologies[tech] || 0) + 1
			})
		})

		// Calculate categories
		caseStudies.forEach(study => {
			stats.categories[study.category] = (stats.categories[study.category] || 0) + 1
		})

		// Calculate time-based stats
		caseStudies.forEach(study => {
			const studyDate = study.publishedAt || study.createdAt

			if (studyDate >= today) {
				stats.today++
			}
			if (studyDate >= weekAgo) {
				stats.thisWeek++
			}
			if (studyDate >= monthAgo) {
				stats.thisMonth++
			}
		})

		return stats
	}

	/**
	 * Search case studies
	 */
	async search(query: string, options: CaseStudySearchOptions = {}): Promise<CaseStudy[]> {
		const { fields = ['title', 'client', 'challenge', 'solution', 'results', 'technologies'], fuzzy = true, limit = 10 } = options
		const caseStudies = await this.loadAllCaseStudies()
		const searchLower = query.toLowerCase()
		const results: CaseStudy[] = []

		for (const study of caseStudies) {
			let score = 0

			// Title search (highest weight)
			if (fields.includes('title') && study.title.toLowerCase().includes(searchLower)) {
				score += 10
			}

			// Client search (high weight)
			if (fields.includes('client') && study.client.toLowerCase().includes(searchLower)) {
				score += 8
			}

			// Challenge search (medium weight)
			if (fields.includes('challenge') && study.challenge.toLowerCase().includes(searchLower)) {
				score += 5
			}

			// Solution search (medium weight)
			if (fields.includes('solution') && study.solution.toLowerCase().includes(searchLower)) {
				score += 5
			}

			// Results search (medium weight)
			if (fields.includes('results') && study.results.toLowerCase().includes(searchLower)) {
				score += 5
			}

			// Technologies search (low weight)
			if (fields.includes('technologies')) {
				study.technologies.forEach(tech => {
					if (tech.toLowerCase().includes(searchLower)) {
						score += 3
					}
				})
			}

			// Industry search (low weight)
			if (study.industry.toLowerCase().includes(searchLower)) {
				score += 2
			}

			// Category search (low weight)
			if (study.category.toLowerCase().includes(searchLower)) {
				score += 1
			}

			if (score > 0) {
				results.push({ ...study, relevanceScore: score })
			}
		}

		// Sort by relevance score and limit results
		return results
			.sort((a, b) => (b as any).relevanceScore - (a as any).relevanceScore)
			.slice(0, limit)
	}

	/**
	 * Find related case studies
	 */
	async findRelated(study: CaseStudy, options: CaseStudyRelatedOptions = {}): Promise<CaseStudy[]> {
		const { byIndustry = true, byTechnology = true, byClient = false, limit = 5, minScore = 1 } = options
		const allCaseStudies = await this.loadAllCaseStudies()
		const relatedCaseStudies: Array<{ study: CaseStudy; score: number }> = []

		for (const candidateStudy of allCaseStudies) {
			// Skip the same study
			if (candidateStudy.id === study.id) {
				continue
			}

			let score = 0

			// Score by industry
			if (byIndustry && candidateStudy.industry === study.industry) {
				score += 3
			}

			// Score by technologies
			if (byTechnology) {
				const commonTechs = candidateStudy.technologies.filter(tech => study.technologies.includes(tech))
				score += commonTechs.length * 2
			}

			// Score by client
			if (byClient && candidateStudy.client === study.client) {
				score += 1
			}

			// Score by category
			if (candidateStudy.category === study.category) {
				score += 1
			}

			if (score >= minScore) {
				relatedCaseStudies.push({ study: candidateStudy, score })
			}
		}

		// Sort by score and limit results
		return relatedCaseStudies
			.sort((a, b) => b.score - a.score)
			.slice(0, limit)
			.map(item => item.study)
	}

	/**
	 * Private helper methods
	 */
	private ensureStorageDirectory(): void {
		if (!existsSync(this.storagePath)) {
			mkdirSync(this.storagePath, { recursive: true })
		}
	}

	private async loadAllCaseStudies(): Promise<CaseStudy[]> {
		const filePath = join(this.storagePath, 'case-studies.json')

		if (!existsSync(filePath)) {
			return []
		}

		try {
			const content = readFileSync(filePath, 'utf-8')
			const data = JSON.parse(content)
			return data.map((study: any) => ({
				...study,
				createdAt: new Date(study.createdAt),
				updatedAt: new Date(study.updatedAt),
				publishedAt: study.publishedAt ? new Date(study.publishedAt) : undefined
			}))
		} catch (error) {
			console.error('Error loading case studies:', error)
			return []
		}
	}

	private async saveAllCaseStudies(caseStudies: CaseStudy[]): Promise<void> {
		const filePath = join(this.storagePath, 'case-studies.json')
		const content = JSON.stringify(caseStudies, null, 2)
		writeFileSync(filePath, content, 'utf-8')
	}
}