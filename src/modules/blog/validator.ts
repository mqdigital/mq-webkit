import { z } from 'zod'
import type { BlogPost, CreateBlogPostRequest, UpdateBlogPostRequest } from '../../types/models.js'
import type { BlogModuleConfig } from './types.js'

export class BlogValidator {
	constructor(private config: BlogModuleConfig) {}

	/**
	 * Validate a complete blog post
	 */
	validate(postData: Partial<BlogPost>): { isValid: boolean; errors: string[] } {
		const errors: string[] = []

		// Validate required fields for creation
		if (!postData.title) {
			errors.push('Title is required')
		} else if (postData.title.length < 2) {
			errors.push('Title must be at least 2 characters long')
		} else if (postData.title.length > 200) {
			errors.push('Title must be less than 200 characters long')
		}

		if (!postData.content) {
			errors.push('Content is required')
		} else if (postData.content.length < 10) {
			errors.push('Content must be at least 10 characters long')
		}

		// Validate slug
		if (postData.slug) {
			const slugErrors = this.validateSlug(postData.slug)
			errors.push(...slugErrors)
		}

		// Validate excerpt
		if (postData.excerpt) {
			if (postData.excerpt.length > this.config.maxExcerptLength) {
				errors.push(`Excerpt must be less than ${this.config.maxExcerptLength} characters long`)
			}
		}

		// Validate author
		if (postData.author && postData.author.length < 2) {
			errors.push('Author name must be at least 2 characters long')
		}

		// Validate category
		if (postData.category && postData.category.length < 2) {
			errors.push('Category must be at least 2 characters long')
		}

		// Validate tags
		if (postData.tags) {
			if (!Array.isArray(postData.tags)) {
				errors.push('Tags must be an array')
			} else {
				postData.tags.forEach((tag, index) => {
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
		if (postData.image && postData.image.length > 0) {
			try {
				new URL(postData.image)
			} catch {
				if (!postData.image.startsWith('/')) {
					errors.push('Image must be a valid URL or start with "/" for relative paths')
				}
			}
		}

		// Validate status
		if (postData.status && !['draft', 'published', 'archived'].includes(postData.status)) {
			errors.push('Status must be one of: draft, published, archived')
		}

		// Validate dates
		if (postData.publishedAt && !(postData.publishedAt instanceof Date)) {
			errors.push('Published date must be a valid Date object')
		}

		if (postData.createdAt && !(postData.createdAt instanceof Date)) {
			errors.push('Created date must be a valid Date object')
		}

		if (postData.updatedAt && !(postData.updatedAt instanceof Date)) {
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
	validateCreate(postData: CreateBlogPostRequest): { isValid: boolean; errors: string[] } {
		const schema = z.object({
			title: z.string().min(2).max(200),
			content: z.string().min(10),
			slug: z.string().regex(/^[a-z0-9-]+$/).optional(),
			excerpt: z.string().max(this.config.maxExcerptLength).optional(),
			category: z.string().min(2).optional().default('general'),
			tags: z.array(z.string().min(2).max(50)).default([]),
			image: z.string().url().or(z.string().startsWith('/')).optional(),
			featured: z.boolean().default(false),
			status: z.enum(['draft', 'published', 'archived']).default('draft')
		})

		try {
			schema.parse(postData)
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
	validateUpdate(updateData: UpdateBlogPostRequest): { isValid: boolean; errors: string[] } {
		const schema = z.object({
			title: z.string().min(2).max(200).optional(),
			content: z.string().min(10).optional(),
			slug: z.string().regex(/^[a-z0-9-]+$/).optional(),
			excerpt: z.string().max(this.config.maxExcerptLength).optional(),
			category: z.string().min(2).optional(),
			tags: z.array(z.string().min(2).max(50)).optional(),
			image: z.string().url().or(z.string().startsWith('/')).optional(),
			featured: z.boolean().optional(),
			status: z.enum(['draft', 'published', 'archived']).optional()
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
	 * Check if content contains mature content (basic implementation)
	 */
	containsMatureContent(content: string): boolean {
		const matureWords = ['spam', 'scam', 'adult', 'explicit'] // Add more words as needed
		const contentLower = content.toLowerCase()
		return matureWords.some(word => contentLower.includes(word))
	}

	/**
	 * Validate meta description length
	 */
	validateMetaDescription(description: string): boolean {
		return description.length >= 50 && description.length <= 160
	}

	/**
	 * Validate SEO keywords
	 */
	validateKeywords(keywords: string[]): boolean {
		return keywords.every(keyword =>
			keyword.length >= 2 &&
			keyword.length <= 50 &&
			/^[a-zA-Z0-9\s-]+$/.test(keyword)
		)
	}
}