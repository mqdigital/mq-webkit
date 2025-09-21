import { z } from 'zod'
import type { CaseStudy, CreateCaseStudyRequest, UpdateCaseStudyRequest } from '../../types/models.js'
import type { CaseStudyModuleConfig } from './types.js'

export class CaseStudyValidator {
	constructor(private config: CaseStudyModuleConfig) {}

	/**
	 * Validate a complete case study
	 */
	validate(studyData: Partial<CaseStudy>): { isValid: boolean; errors: string[] } {
		const errors: string[] = []

		// Validate required fields for creation
		if (!studyData.title) {
			errors.push('Title is required')
		} else if (studyData.title.length < 2) {
			errors.push('Title must be at least 2 characters long')
		} else if (studyData.title.length > 200) {
			errors.push('Title must be less than 200 characters long')
		}

		if (!studyData.client) {
			errors.push('Client name is required')
		} else if (studyData.client.length < 2) {
			errors.push('Client name must be at least 2 characters long')
		} else if (studyData.client.length > 100) {
			errors.push('Client name must be less than 100 characters long')
		}

		if (!studyData.industry) {
			errors.push('Industry is required')
		} else if (studyData.industry.length < 2) {
			errors.push('Industry must be at least 2 characters long')
		} else if (studyData.industry.length > 50) {
			errors.push('Industry must be less than 50 characters long')
		}

		if (!studyData.category) {
			errors.push('Category is required')
		} else if (studyData.category.length < 2) {
			errors.push('Category must be at least 2 characters long')
		} else if (studyData.category.length > 50) {
			errors.push('Category must be less than 50 characters long')
		}

		if (!studyData.challenge) {
			errors.push('Challenge description is required')
		} else if (studyData.challenge.length < 10) {
			errors.push('Challenge description must be at least 10 characters long')
		} else if (studyData.challenge.length > this.config.maxChallengeLength) {
			errors.push(`Challenge description must be less than ${this.config.maxChallengeLength} characters long`)
		}

		if (!studyData.solution) {
			errors.push('Solution description is required')
		} else if (studyData.solution.length < 10) {
			errors.push('Solution description must be at least 10 characters long')
		} else if (studyData.solution.length > this.config.maxSolutionLength) {
			errors.push(`Solution description must be less than ${this.config.maxSolutionLength} characters long`)
		}

		if (!studyData.results) {
			errors.push('Results description is required')
		} else if (studyData.results.length < 10) {
			errors.push('Results description must be at least 10 characters long')
		} else if (studyData.results.length > this.config.maxResultsLength) {
			errors.push(`Results description must be less than ${this.config.maxResultsLength} characters long`)
		}

		// Validate slug
		if (studyData.slug) {
			const slugErrors = this.validateSlug(studyData.slug)
			errors.push(...slugErrors)
		}

		// Validate duration
		if (studyData.duration) {
			if (studyData.duration.length < 2) {
				errors.push('Duration must be at least 2 characters long')
			} else if (studyData.duration.length > 50) {
				errors.push('Duration must be less than 50 characters long')
			}
		}

		// Validate team size
		if (studyData.teamSize !== undefined) {
			if (typeof studyData.teamSize !== 'number' || studyData.teamSize < 1) {
				errors.push('Team size must be a positive number')
			} else if (studyData.teamSize > 1000) {
				errors.push('Team size must be less than 1000')
			}
		}

		// Validate technologies
		if (studyData.technologies) {
			if (!Array.isArray(studyData.technologies)) {
				errors.push('Technologies must be an array')
			} else {
				studyData.technologies.forEach((tech, index) => {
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

		// Validate tags
		if (studyData.tags) {
			if (!Array.isArray(studyData.tags)) {
				errors.push('Tags must be an array')
			} else {
				studyData.tags.forEach((tag, index) => {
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

		// Validate budget
		if (studyData.budget) {
			if (studyData.budget.length < 2) {
				errors.push('Budget must be at least 2 characters long')
			} else if (studyData.budget.length > 100) {
				errors.push('Budget must be less than 100 characters long')
			}
		}

		// Validate website
		if (studyData.website) {
			try {
				new URL(studyData.website)
			} catch {
				if (!studyData.website.startsWith('/')) {
					errors.push('Website must be a valid URL or start with "/" for relative paths')
				}
			}
		}

		// Validate image URL
		if (studyData.image && studyData.image.length > 0) {
			try {
				new URL(studyData.image)
			} catch {
				if (!studyData.image.startsWith('/')) {
					errors.push('Image must be a valid URL or start with "/" for relative paths')
				}
			}
		}

		// Validate images array
		if (studyData.images) {
			if (!Array.isArray(studyData.images)) {
				errors.push('Images must be an array')
			} else {
				studyData.images.forEach((img, index) => {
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

		// Validate status
		if (studyData.status && !['draft', 'published', 'archived'].includes(studyData.status)) {
			errors.push('Status must be one of: draft, published, archived')
		}

		// Validate dates
		if (studyData.publishedAt && !(studyData.publishedAt instanceof Date)) {
			errors.push('Published date must be a valid Date object')
		}

		if (studyData.createdAt && !(studyData.createdAt instanceof Date)) {
			errors.push('Created date must be a valid Date object')
		}

		if (studyData.updatedAt && !(studyData.updatedAt instanceof Date)) {
			errors.push('Updated date must be a valid Date object')
		}

		// Validate testimonial
		if (studyData.testimonial) {
			if (!studyData.testimonial.quote || studyData.testimonial.quote.length < 10) {
				errors.push('Testimonial quote must be at least 10 characters long')
			}
			if (!studyData.testimonial.author || studyData.testimonial.author.length < 2) {
				errors.push('Testimonial author must be at least 2 characters long')
			}
			if (!studyData.testimonial.position || studyData.testimonial.position.length < 2) {
				errors.push('Testimonial position must be at least 2 characters long')
			}
			if (!studyData.testimonial.company || studyData.testimonial.company.length < 2) {
				errors.push('Testimonial company must be at least 2 characters long')
			}
		}

		return {
			isValid: errors.length === 0,
			errors
		}
	}

	/**
	 * Validate create request
	 */
	validateCreate(studyData: CreateCaseStudyRequest): { isValid: boolean; errors: string[] } {
		const schema = z.object({
			title: z.string().min(2).max(200),
			client: z.string().min(2).max(100),
			industry: z.string().min(2).max(50),
			category: z.string().min(2).max(50),
			challenge: z.string().min(10).max(this.config.maxChallengeLength),
			solution: z.string().min(10).max(this.config.maxSolutionLength),
			results: z.string().min(10).max(this.config.maxResultsLength),
			technologies: z.array(z.string().min(2).max(50)).min(1),
			duration: z.string().min(2).max(50).default(this.config.defaultDuration),
			teamSize: z.number().positive().max(1000).optional(),
			budget: z.string().min(2).max(100).optional(),
			website: z.string().url().or(z.string().startsWith('/')).optional(),
			featured: z.boolean().default(false),
			image: z.string().url().or(z.string().startsWith('/')).default(''),
			images: z.array(z.string().url().or(z.string().startsWith('/'))).default([]),
			tags: z.array(z.string().min(2).max(50)).default([]),
			status: z.enum(['draft', 'published', 'archived']).default('draft'),
			testimonial: z.object({
				quote: z.string().min(10),
				author: z.string().min(2),
				position: z.string().min(2),
				company: z.string().min(2),
				avatar: z.string().url().or(z.string().startsWith('/')).optional()
			}).optional()
		})

		try {
			schema.parse(studyData)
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
	validateUpdate(updateData: UpdateCaseStudyRequest): { isValid: boolean; errors: string[] } {
		const schema = z.object({
			title: z.string().min(2).max(200).optional(),
			client: z.string().min(2).max(100).optional(),
			industry: z.string().min(2).max(50).optional(),
			category: z.string().min(2).max(50).optional(),
			challenge: z.string().min(10).max(this.config.maxChallengeLength).optional(),
			solution: z.string().min(10).max(this.config.maxSolutionLength).optional(),
			results: z.string().min(10).max(this.config.maxResultsLength).optional(),
			technologies: z.array(z.string().min(2).max(50)).optional(),
			duration: z.string().min(2).max(50).optional(),
			teamSize: z.number().positive().max(1000).optional(),
			budget: z.string().min(2).max(100).optional(),
			website: z.string().url().or(z.string().startsWith('/')).optional(),
			featured: z.boolean().optional(),
			image: z.string().url().or(z.string().startsWith('/')).optional(),
			images: z.array(z.string().url().or(z.string().startsWith('/'))).optional(),
			tags: z.array(z.string().min(2).max(50)).optional(),
			status: z.enum(['draft', 'published', 'archived']).optional(),
			testimonial: z.object({
				quote: z.string().min(10),
				author: z.string().min(2),
				position: z.string().min(2),
				company: z.string().min(2),
				avatar: z.string().url().or(z.string().startsWith('/')).optional()
			}).optional()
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