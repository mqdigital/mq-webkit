import { z } from 'zod'
import type { Project, CreateProjectRequest, UpdateProjectRequest } from '../../types/models.js'
import type { ProjectModuleConfig } from './types.js'

export class ProjectValidator {
	constructor(private config: ProjectModuleConfig) {}

	/**
	 * Validate a complete project
	 */
	validate(projectData: Partial<Project>): { isValid: boolean; errors: string[] } {
		const errors: string[] = []

		// Validate required fields for creation
		if (!projectData.title) {
			errors.push('Title is required')
		} else if (projectData.title.length < 2) {
			errors.push('Title must be at least 2 characters long')
		} else if (projectData.title.length > 200) {
			errors.push('Title must be less than 200 characters long')
		}

		if (!projectData.description) {
			errors.push('Description is required')
		} else if (projectData.description.length < 10) {
			errors.push('Description must be at least 10 characters long')
		} else if (projectData.description.length > this.config.maxDescriptionLength) {
			errors.push(`Description must be less than ${this.config.maxDescriptionLength} characters long`)
		}

		if (!projectData.overview) {
			errors.push('Overview is required')
		} else if (projectData.overview.length < 10) {
			errors.push('Overview must be at least 10 characters long')
		} else if (projectData.overview.length > this.config.maxOverviewLength) {
			errors.push(`Overview must be less than ${this.config.maxOverviewLength} characters long`)
		}

		if (!projectData.category) {
			errors.push('Category is required')
		} else if (projectData.category.length < 2) {
			errors.push('Category must be at least 2 characters long')
		} else if (projectData.category.length > 50) {
			errors.push('Category must be less than 50 characters long')
		}

		// Validate slug
		if (projectData.slug) {
			const slugErrors = this.validateSlug(projectData.slug)
			errors.push(...slugErrors)
		}

		// Validate status
		if (projectData.status && !['planning', 'in-progress', 'completed', 'on-hold', 'cancelled'].includes(projectData.status)) {
			errors.push('Status must be one of: planning, in-progress, completed, on-hold, cancelled')
		}

		// Validate dates
		if (projectData.startDate && !(projectData.startDate instanceof Date)) {
			errors.push('Start date must be a valid Date object')
		}

		if (projectData.endDate && !(projectData.endDate instanceof Date)) {
			errors.push('End date must be a valid Date object')
		}

		if (projectData.startDate && projectData.endDate && projectData.startDate > projectData.endDate) {
			errors.push('Start date must be before end date')
		}

		// Validate client
		if (projectData.client && projectData.client.length < 2) {
			errors.push('Client name must be at least 2 characters long')
		}

		// Validate budget
		if (projectData.budget) {
			if (projectData.budget.length < 2) {
				errors.push('Budget must be at least 2 characters long')
			} else if (projectData.budget.length > 100) {
				errors.push('Budget must be less than 100 characters long')
			}
		}

		// Validate technologies
		if (projectData.technologies) {
			if (!Array.isArray(projectData.technologies)) {
				errors.push('Technologies must be an array')
			} else {
				projectData.technologies.forEach((tech, index) => {
					if (typeof tech !== 'string') {
						errors.push(`Technology at index ${index} must be a string`)
					} else if (tech.length < 2) {
						errors.push(`Technology "${tech}" must be at least 2 characters long`)
					} else if (tech.length > 50) {
						errors.push(`Technology "${tech}" must be less than 50 characters long`)
					} else if (!/^[a-zA-Z0-9\s\-+.]+$/.test(tech)) {
						errors.push(`Technology "${tech}" can only contain letters, numbers, spaces, hyphens, and periods`)
					}
				})
			}
		}

		// Validate features
		if (projectData.features) {
			if (!Array.isArray(projectData.features)) {
				errors.push('Features must be an array')
			} else {
				projectData.features.forEach((feature, index) => {
					if (!feature.title || feature.title.length < 2) {
						errors.push(`Feature title at index ${index} must be at least 2 characters long`)
					}
					if (!feature.description || feature.description.length < 10) {
						errors.push(`Feature description at index ${index} must be at least 10 characters long`)
					}
					if (!['planned', 'in-progress', 'completed', 'deferred'].includes(feature.status)) {
						errors.push(`Feature status at index ${index} must be one of: planned, in-progress, completed, deferred`)
					}
					if (!['low', 'medium', 'high', 'critical'].includes(feature.priority)) {
						errors.push(`Feature priority at index ${index} must be one of: low, medium, high, critical`)
					}
					if (feature.completedAt && !(feature.completedAt instanceof Date)) {
						errors.push(`Feature completedAt at index ${index} must be a valid Date object`)
					}
				})
			}
		}

		// Validate repository
		if (projectData.repository) {
			if (!projectData.repository.url) {
				errors.push('Repository URL is required')
			} else {
				try {
					new URL(projectData.repository.url)
				} catch {
					errors.push('Repository URL must be a valid URL')
				}
			}
			if (!['github', 'gitlab', 'bitbucket', 'other'].includes(projectData.repository.platform)) {
				errors.push('Repository platform must be one of: github, gitlab, bitbucket, other')
			}
			if (!['public', 'private'].includes(projectData.repository.type)) {
				errors.push('Repository type must be one of: public, private')
			}
		}

		// Validate documentation
		if (projectData.documentation) {
			if (!Array.isArray(projectData.documentation)) {
				errors.push('Documentation must be an array')
			} else {
				projectData.documentation.forEach((doc, index) => {
					if (!doc.url) {
						errors.push(`Documentation URL at index ${index} is required`)
					} else {
						try {
							new URL(doc.url)
						} catch {
							errors.push(`Documentation URL at index ${index} must be a valid URL`)
						}
					}
					if (!['readme', 'wiki', 'docs', 'api', 'guide'].includes(doc.type)) {
						errors.push(`Documentation type at index ${index} must be one of: readme, wiki, docs, api, guide`)
					}
					if (!doc.title || doc.title.length < 2) {
						errors.push(`Documentation title at index ${index} must be at least 2 characters long`)
					}
				})
			}
		}

		// Validate team
		if (projectData.team) {
			if (!Array.isArray(projectData.team)) {
				errors.push('Team must be an array')
			} else {
				projectData.team.forEach((member, index) => {
					if (!member.name || member.name.length < 2) {
						errors.push(`Team member name at index ${index} must be at least 2 characters long`)
					}
					if (!member.role || member.role.length < 2) {
						errors.push(`Team member role at index ${index} must be at least 2 characters long`)
					}
					if (!Array.isArray(member.responsibilities) || member.responsibilities.length === 0) {
						errors.push(`Team member responsibilities at index ${index} must be a non-empty array`)
					}
				})
			}
		}

		// Validate timeline
		if (projectData.timeline) {
			if (!Array.isArray(projectData.timeline)) {
				errors.push('Timeline must be an array')
			} else {
				projectData.timeline.forEach((item, index) => {
					if (!item.date || !(item.date instanceof Date)) {
						errors.push(`Timeline date at index ${index} must be a valid Date object`)
					}
					if (!item.title || item.title.length < 2) {
						errors.push(`Timeline title at index ${index} must be at least 2 characters long`)
					}
					if (!item.description || item.description.length < 10) {
						errors.push(`Timeline description at index ${index} must be at least 10 characters long`)
					}
					if (!['milestone', 'event', 'update'].includes(item.type)) {
						errors.push(`Timeline type at index ${index} must be one of: milestone, event, update`)
					}
				})
			}
		}

		// Validate tags
		if (projectData.tags) {
			if (!Array.isArray(projectData.tags)) {
				errors.push('Tags must be an array')
			} else {
				projectData.tags.forEach((tag, index) => {
					if (typeof tag !== 'string') {
						errors.push(`Tag at index ${index} must be a string`)
					} else if (tag.length < 2) {
						errors.push(`Tag "${tag}" must be at least 2 characters long`)
					} else if (tag.length > 50) {
						errors.push(`Tag "${tag}" must be less than 50 characters long`)
					} else if (!/^[a-zA-Z0-9\s-]+$/.test(tag)) {
						errors.push(`Tag "${tag}" can only contain letters, numbers, spaces, and hyphens`)
					}
				})
			}
		}

		// Validate image URL
		if (projectData.image && projectData.image.length > 0) {
			try {
				new URL(projectData.image)
			} catch {
				if (!projectData.image.startsWith('/')) {
					errors.push('Image must be a valid URL or start with "/" for relative paths')
				}
			}
		}

		// Validate images array
		if (projectData.images) {
			if (!Array.isArray(projectData.images)) {
				errors.push('Images must be an array')
			} else {
				projectData.images.forEach((img, index) => {
					if (typeof img !== 'string') {
						errors.push(`Image at index ${index} must be a string`)
					} else if (img.length > 0) {
						try {
							new URL(img)
						} catch {
							if (!img.startsWith('/')) {
								errors.push(`Image at index ${index} must be a valid URL or start with "/" for relative paths`)
							}
						}
					}
				})
			}
		}

		// Validate demo URL
		if (projectData.demoUrl) {
			try {
				new URL(projectData.demoUrl)
			} catch {
				errors.push('Demo URL must be a valid URL')
			}
		}

		// Validate test URL
		if (projectData.testUrl) {
			try {
				new URL(projectData.testUrl)
			} catch {
				errors.push('Test URL must be a valid URL')
			}
		}

		// Validate dates
		if (projectData.publishedAt && !(projectData.publishedAt instanceof Date)) {
			errors.push('Published date must be a valid Date object')
		}

		if (projectData.createdAt && !(projectData.createdAt instanceof Date)) {
			errors.push('Created date must be a valid Date object')
		}

		if (projectData.updatedAt && !(projectData.updatedAt instanceof Date)) {
			errors.push('Updated date must be a valid Date object')
		}

		return {
			isValid: errors.length === 0,
			errors
		}
	}

	/**
	 * Validate create request
	 */
	validateCreate(projectData: CreateProjectRequest): { isValid: boolean; errors: string[] } {
		const schema = z.object({
			title: z.string().min(2).max(200),
			description: z.string().min(10).max(this.config.maxDescriptionLength),
			overview: z.string().min(10).max(this.config.maxOverviewLength),
			category: z.string().min(2).max(50),
			technologies: z.array(z.string().min(2).max(50)).min(1),
			features: z.array(z.object({
				title: z.string().min(2),
				description: z.string().min(10),
				status: z.enum(['planned', 'in-progress', 'completed', 'deferred']),
				priority: z.enum(['low', 'medium', 'high', 'critical']),
				completedAt: z.date().optional()
			})).default([]),
			status: z.enum(['planning', 'in-progress', 'completed', 'on-hold', 'cancelled']).default(this.config.defaultStatus),
			startDate: z.date().optional(),
			endDate: z.date().optional(),
			client: z.string().min(2).max(100).optional(),
			budget: z.string().min(2).max(100).optional(),
			repository: z.object({
				url: z.string().url(),
				platform: z.enum(['github', 'gitlab', 'bitbucket', 'other']),
				type: z.enum(['public', 'private']),
				stars: z.number().optional(),
				forks: z.number().optional(),
				language: z.string().optional(),
				lastCommit: z.date().optional()
			}).optional(),
			documentation: z.array(z.object({
				url: z.string().url(),
				type: z.enum(['readme', 'wiki', 'docs', 'api', 'guide']),
				title: z.string().min(2),
				description: z.string().optional()
			})).default([]),
			team: z.array(z.object({
				id: z.string(),
				name: z.string().min(2),
				role: z.string().min(2),
				avatar: z.string().url().or(z.string().startsWith('/')).optional(),
				email: z.string().email().optional(),
				responsibilities: z.array(z.string())
			})).default([]),
			timeline: z.array(z.object({
				date: z.date(),
				title: z.string().min(2),
				description: z.string().min(10),
				type: z.enum(['milestone', 'event', 'update'])
			})).default([]),
			featured: z.boolean().default(false),
			image: z.string().url().or(z.string().startsWith('/')).default(''),
			images: z.array(z.string().url().or(z.string().startsWith('/'))).default([]),
			tags: z.array(z.string().min(2).max(50)).default([]),
			demoUrl: z.string().url().optional(),
			testUrl: z.string().url().optional()
		})

		try {
			schema.parse(projectData)
			return { isValid: true, errors: [] }
		} catch (error) {
			if (error instanceof z.ZodError) {
				const errors = error.errors.map(err => `${err.path.join('.')}: ${err.message}`)
				return { isValid: false, errors }
			}
			return { isValid: false, errors: ['Validation failed'] }
		}
	}

	/**
	 * Validate update request
	 */
	validateUpdate(updateData: UpdateProjectRequest): { isValid: boolean; errors: string[] } {
		const schema = z.object({
			title: z.string().min(2).max(200).optional(),
			description: z.string().min(10).max(this.config.maxDescriptionLength).optional(),
			overview: z.string().min(10).max(this.config.maxOverviewLength).optional(),
			category: z.string().min(2).max(50).optional(),
			technologies: z.array(z.string().min(2).max(50)).optional(),
			features: z.array(z.object({
				title: z.string().min(2),
				description: z.string().min(10),
				status: z.enum(['planned', 'in-progress', 'completed', 'deferred']),
				priority: z.enum(['low', 'medium', 'high', 'critical']),
				completedAt: z.date().optional()
			})).optional(),
			status: z.enum(['planning', 'in-progress', 'completed', 'on-hold', 'cancelled']).optional(),
			startDate: z.date().optional(),
			endDate: z.date().optional(),
			client: z.string().min(2).max(100).optional(),
			budget: z.string().min(2).max(100).optional(),
			repository: z.object({
				url: z.string().url(),
				platform: z.enum(['github', 'gitlab', 'bitbucket', 'other']),
				type: z.enum(['public', 'private']),
				stars: z.number().optional(),
				forks: z.number().optional(),
				language: z.string().optional(),
				lastCommit: z.date().optional()
			}).optional(),
			documentation: z.array(z.object({
				url: z.string().url(),
				type: z.enum(['readme', 'wiki', 'docs', 'api', 'guide']),
				title: z.string().min(2),
				description: z.string().optional()
			})).optional(),
			team: z.array(z.object({
				id: z.string(),
				name: z.string().min(2),
				role: z.string().min(2),
				avatar: z.string().url().or(z.string().startsWith('/')).optional(),
				email: z.string().email().optional(),
				responsibilities: z.array(z.string())
			})).optional(),
			timeline: z.array(z.object({
				date: z.date(),
				title: z.string().min(2),
				description: z.string().min(10),
				type: z.enum(['milestone', 'event', 'update'])
			})).optional(),
			featured: z.boolean().optional(),
			image: z.string().url().or(z.string().startsWith('/')).optional(),
			images: z.array(z.string().url().or(z.string().startsWith('/'))).optional(),
			tags: z.array(z.string().min(2).max(50)).optional(),
			demoUrl: z.string().url().optional(),
			testUrl: z.string().url().optional()
		})

		try {
			schema.parse(updateData)
			return { isValid: true, errors: [] }
		} catch (error) {
			if (error instanceof z.ZodError) {
				const errors = error.errors.map(err => `${err.path.join('.')}: ${err.message}`)
				return { isValid: false, errors }
			}
			return { isValid: false, errors: ['Validation failed'] }
		}
	}

	/**
	 * Validate slug format
	 */
	private validateSlug(slug: string): string[] {
		const errors: string[] = []

		if (!/^[a-z0-9-]+$/.test(slug)) {
			errors.push('Slug can only contain lowercase letters, numbers, and hyphens')
		}

		if (slug.length < 2) {
			errors.push('Slug must be at least 2 characters long')
		}

		if (slug.length > 100) {
			errors.push('Slug must be less than 100 characters long')
		}

		if (slug.startsWith('-') || slug.endsWith('-')) {
			errors.push('Slug cannot start or end with a hyphen')
		}

		if (slug.includes('--')) {
			errors.push('Slug cannot contain consecutive hyphens')
		}

		return errors
	}

	/**
	 * Generate a valid slug from a title
	 */
	generateSlug(title: string): string {
		return title
			.toLowerCase()
			.replace(/[^a-z0-9\s-]/g, '')
			.replace(/\s+/g, '-')
			.replace(/-+/g, '-')
			.replace(/^-|-$/g, '')
	}

	/**
	 * Validate image file format
	 */
	validateImageFormat(imageUrl: string): boolean {
		const supportedFormats = ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.svg']
		return supportedFormats.some(format => imageUrl.toLowerCase().endsWith(format))
	}

	/**
	 * Validate meta description length
	 */
	validateMetaDescription(description: string): boolean {
		return description.length >= 50 && description.length <= 160
	}

	/**
	 * Validate keywords
	 */
	validateKeywords(keywords: string[]): boolean {
		return keywords.every(keyword =>
			keyword.length >= 2 &&
			keyword.length <= 50 &&
			/^[a-zA-Z0-9\s-]+$/.test(keyword)
		)
	}
}