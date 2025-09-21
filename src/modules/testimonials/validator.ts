import { z } from 'zod'
import type { Testimonial, CreateTestimonialRequest, UpdateTestimonialRequest } from '../../types/models.js'
import type { TestimonialModuleConfig } from './types.js'

export class TestimonialValidator {
	constructor(private config: TestimonialModuleConfig) {}

	/**
	 * Validate a complete testimonial
	 */
	validate(testimonialData: Partial<Testimonial>): { isValid: boolean; errors: string[] } {
		const errors: string[] = []

		// Validate required fields for creation
		if (!testimonialData.author) {
			errors.push('Author name is required')
		} else if (testimonialData.author.length < 2) {
			errors.push('Author name must be at least 2 characters long')
		} else if (testimonialData.author.length > 100) {
			errors.push('Author name must be less than 100 characters long')
		}

		if (!testimonialData.role) {
			errors.push('Role is required')
		} else if (testimonialData.role.length < 2) {
			errors.push('Role must be at least 2 characters long')
		} else if (testimonialData.role.length > this.config.maxRoleLength) {
			errors.push(`Role must be less than ${this.config.maxRoleLength} characters long`)
		}

		if (!testimonialData.company) {
			errors.push('Company is required')
		} else if (testimonialData.company.length < 2) {
			errors.push('Company must be at least 2 characters long')
		} else if (testimonialData.company.length > this.config.maxCompanyLength) {
			errors.push(`Company must be less than ${this.config.maxCompanyLength} characters long`)
		}

		if (!testimonialData.content) {
			errors.push('Content is required')
		} else if (testimonialData.content.length < 10) {
			errors.push('Content must be at least 10 characters long')
		} else if (testimonialData.content.length > this.config.maxContentLength) {
			errors.push(`Content must be less than ${this.config.maxContentLength} characters long`)
		}

		// Validate email
		if (testimonialData.email) {
			try {
				// Basic email validation
				if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(testimonialData.email)) {
					errors.push('Email must be a valid email address')
				}
			} catch {
				errors.push('Email must be a valid email address')
			}
		}

		// Validate rating
		if (testimonialData.rating !== undefined) {
			if (typeof testimonialData.rating !== 'number' || testimonialData.rating < 1 || testimonialData.rating > 5) {
				errors.push('Rating must be a number between 1 and 5')
			}
		}

		// Validate category
		if (testimonialData.category) {
			if (testimonialData.category.length < 2) {
				errors.push('Category must be at least 2 characters long')
			} else if (testimonialData.category.length > 50) {
				errors.push('Category must be less than 50 characters long')
			}
		}

		// Validate image URL
		if (testimonialData.image && testimonialData.image.length > 0) {
			try {
				new URL(testimonialData.image)
			} catch {
				if (!testimonialData.image.startsWith('/')) {
					errors.push('Image must be a valid URL or start with "/" for relative paths')
				}
			}
		}

		// Validate media
		if (testimonialData.media) {
			if (!Array.isArray(testimonialData.media)) {
				errors.push('Media must be an array')
			} else {
				testimonialData.media.forEach((media, index) => {
					if (!['image', 'video', 'audio'].includes(media.type)) {
						errors.push(`Media type at index ${index} must be one of: image, video, audio`)
					}
					if (!media.url) {
						errors.push(`Media URL at index ${index} is required`)
					} else {
						try {
							new URL(media.url)
						} catch {
							if (!media.url.startsWith('/')) {
								errors.push(`Media URL at index ${index} must be a valid URL or start with "/" for relative paths`)
							}
						}
					}
					if (media.type === 'video' && media.duration && (typeof media.duration !== 'number' || media.duration <= 0)) {
						errors.push(`Media duration at index ${index} must be a positive number`)
					}
				})
			}
		}

		// Validate verification
		if (testimonialData.verification) {
			if (!['email', 'linkedin', 'manual', 'third-party'].includes(testimonialData.verification.method)) {
				errors.push('Verification method must be one of: email, linkedin, manual, third-party')
			}
			if (testimonialData.verification.verifiedAt && !(testimonialData.verification.verifiedAt instanceof Date)) {
				errors.push('Verification verifiedAt must be a valid Date object')
			}
		}

		// Validate tags
		if (testimonialData.tags) {
			if (!Array.isArray(testimonialData.tags)) {
				errors.push('Tags must be an array')
			} else {
				testimonialData.tags.forEach((tag, index) => {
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

		// Validate dates
		if (testimonialData.publishedAt && !(testimonialData.publishedAt instanceof Date)) {
			errors.push('Published date must be a valid Date object')
		}

		if (testimonialData.createdAt && !(testimonialData.createdAt instanceof Date)) {
			errors.push('Created date must be a valid Date object')
		}

		if (testimonialData.updatedAt && !(testimonialData.updatedAt instanceof Date)) {
			errors.push('Updated date must be a valid Date object')
		}

		if (testimonialData.expiresAt && !(testimonialData.expiresAt instanceof Date)) {
			errors.push('Expires date must be a valid Date object')
		}

		if (testimonialData.expiresAt && testimonialData.publishedAt && testimonialData.expiresAt <= testimonialData.publishedAt) {
			errors.push('Expires date must be after published date')
		}

		// Validate source
		if (testimonialData.source && !['direct', 'email', 'form', 'import', 'api'].includes(testimonialData.source)) {
			errors.push('Source must be one of: direct, email, form, import, api')
		}

		return {
			isValid: errors.length === 0,
			errors
		}
	}

	/**
	 * Validate create request
	 */
	validateCreate(testimonialData: CreateTestimonialRequest): { isValid: boolean; errors: string[] } {
		const schema = z.object({
			author: z.string().min(2).max(100),
			email: z.string().email().optional(),
			role: z.string().min(2).max(this.config.maxRoleLength),
			company: z.string().min(2).max(this.config.maxCompanyLength),
			content: z.string().min(10).max(this.config.maxContentLength),
			rating: z.number().min(1).max(5).optional(),
			category: z.string().min(2).max(50).optional(),
			featured: z.boolean().default(false),
			verified: z.boolean().default(false),
			image: z.string().url().or(z.string().startsWith('/')).optional(),
			media: z.array(z.object({
				type: z.enum(['image', 'video', 'audio']),
				url: z.string().url().or(z.string().startsWith('/')),
				title: z.string().optional(),
				description: z.string().optional(),
				duration: z.number().positive().optional(),
				thumbnail: z.string().url().or(z.string().startsWith('/')).optional()
			})).default([]),
			tags: z.array(z.string().min(2).max(50)).default([]),
			expiresAt: z.date().optional(),
			source: z.enum(['direct', 'email', 'form', 'import', 'api']).default('direct'),
			metadata: z.object({
				ip: z.string().optional(),
				userAgent: z.string().optional(),
				referrer: z.string().optional(),
				campaign: z.string().optional()
			}).optional()
		})

		try {
			schema.parse(testimonialData)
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
	validateUpdate(updateData: UpdateTestimonialRequest): { isValid: boolean; errors: string[] } {
		const schema = z.object({
			author: z.string().min(2).max(100).optional(),
			email: z.string().email().optional(),
			role: z.string().min(2).max(this.config.maxRoleLength).optional(),
			company: z.string().min(2).max(this.config.maxCompanyLength).optional(),
			content: z.string().min(10).max(this.config.maxContentLength).optional(),
			rating: z.number().min(1).max(5).optional(),
			category: z.string().min(2).max(50).optional(),
			featured: z.boolean().optional(),
			verified: z.boolean().optional(),
			image: z.string().url().or(z.string().startsWith('/')).optional(),
			media: z.array(z.object({
				type: z.enum(['image', 'video', 'audio']),
				url: z.string().url().or(z.string().startsWith('/')),
				title: z.string().optional(),
				description: z.string().optional(),
				duration: z.number().positive().optional(),
				thumbnail: z.string().url().or(z.string().startsWith('/')).optional()
			})).optional(),
			tags: z.array(z.string().min(2).max(50)).optional(),
			expiresAt: z.date().optional(),
			source: z.enum(['direct', 'email', 'form', 'import', 'api']).optional(),
			metadata: z.object({
				ip: z.string().optional(),
				userAgent: z.string().optional(),
				referrer: z.string().optional(),
				campaign: z.string().optional()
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
	 * Validate verification data
	 */
	validateVerification(verification: any): { isValid: boolean; errors: string[] } {
		const errors: string[] = []

		if (!verification || typeof verification !== 'object') {
			errors.push('Verification data must be an object')
			return { isValid: false, errors }
		}

		if (!['email', 'linkedin', 'manual', 'third-party'].includes(verification.method)) {
			errors.push('Verification method must be one of: email, linkedin, manual, third-party')
		}

		if (verification.verifiedAt && !(verification.verifiedAt instanceof Date)) {
			errors.push('Verification verifiedAt must be a valid Date object')
		}

		if (verification.verifiedBy && typeof verification.verifiedBy !== 'string') {
			errors.push('Verification verifiedBy must be a string')
		}

		if (verification.evidence) {
			if (!Array.isArray(verification.evidence)) {
				errors.push('Verification evidence must be an array')
			} else {
				verification.evidence.forEach((evidence: string, index: number) => {
					if (typeof evidence !== 'string' || evidence.length < 5) {
						errors.push(`Evidence at index ${index} must be a string with at least 5 characters`)
					}
				})
			}
		}

		return {
			isValid: errors.length === 0,
			errors
		}
	}

	/**
	 * Validate widget options
	 */
	validateWidgetOptions(options: any): { isValid: boolean; errors: string[] } {
		const errors: string[] = []

		if (options.limit !== undefined && (typeof options.limit !== 'number' || options.limit < 1 || options.limit > 100)) {
			errors.push('Widget limit must be a number between 1 and 100')
		}

		if (options.layout && !['grid', 'carousel', 'list'].includes(options.layout)) {
			errors.push('Widget layout must be one of: grid, carousel, list')
		}

		if (options.showRating !== undefined && typeof options.showRating !== 'boolean') {
			errors.push('Widget showRating must be a boolean')
		}

		if (options.showCompany !== undefined && typeof options.showCompany !== 'boolean') {
			errors.push('Widget showCompany must be a boolean')
		}

		if (options.showRole !== undefined && typeof options.showRole !== 'boolean') {
			errors.push('Widget showRole must be a boolean')
		}

		return {
			isValid: errors.length === 0,
			errors
		}
	}

	/**
	 * Generate excerpt from content
	 */
	generateExcerpt(content: string, maxLength: number = 150): string {
		const plainText = content.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim()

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
	 * Sanitize HTML content
	 */
	sanitizeHTML(content: string): string {
		// Basic HTML sanitization - in a real implementation, you'd use a library like 'sanitize-html'
		return content
			.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
			.replace(/<iframe\b[^<]*(?:(?!<\/iframe>)<[^<]*)*<\/iframe>/gi, '')
			.replace(/javascript:/gi, '')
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

	/**
	 * Check for inappropriate content
	 */
	containsInappropriateContent(content: string): boolean {
		const inappropriateWords = ['spam', 'fake', 'scam', 'hate', 'violence'] // Add more words as needed
		const contentLower = content.toLowerCase()
		return inappropriateWords.some(word => contentLower.includes(word))
	}

	/**
	 * Check for duplicate testimonials
	 */
	isDuplicate(newTestimonial: Partial<Testimonial>, existingTestimonials: Testimonial[]): boolean {
		return existingTestimonials.some(existing => {
			const authorMatch = existing.author.toLowerCase() === newTestimonial.author?.toLowerCase()
			const companyMatch = existing.company.toLowerCase() === newTestimonial.company?.toLowerCase()
			const contentSimilarity = this.calculateContentSimilarity(existing.content, newTestimonial.content || '') > 0.8

			return authorMatch && companyMatch && contentSimilarity
		})
	}

	/**
	 * Calculate content similarity (simple implementation)
	 */
	private calculateContentSimilarity(content1: string, content2: string): number {
		const words1 = content1.toLowerCase().split(/\s+/)
		const words2 = content2.toLowerCase().split(/\s+/)

		const intersection = words1.filter(word => words2.includes(word))
		const union = [...new Set([...words1, ...words2])]

		return intersection.length / union.length
	}
}