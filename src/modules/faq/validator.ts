import { z } from 'zod'
import type { FAQItem, CreateFAQRequest, UpdateFAQRequest } from '../../types/models.js'
import type { FAQModuleConfig } from './types.js'

export class FAQValidator {
	constructor(private config: FAQModuleConfig) {}

	/**
	 * Validate a complete FAQ item
	 */
	validate(faqData: Partial<FAQItem>): { isValid: boolean; errors: string[] } {
		const errors: string[] = []

		// Validate required fields for creation
		if (!faqData.question) {
			errors.push('Question is required')
		} else if (faqData.question.length < 5) {
			errors.push('Question must be at least 5 characters long')
		} else if (faqData.question.length > this.config.maxQuestionLength) {
			errors.push(`Question must be less than ${this.config.maxQuestionLength} characters long`)
		}

		if (!faqData.answer) {
			errors.push('Answer is required')
		} else if (faqData.answer.length < 10) {
			errors.push('Answer must be at least 10 characters long')
		} else if (faqData.answer.length > this.config.maxAnswerLength) {
			errors.push(`Answer must be less than ${this.config.maxAnswerLength} characters long`)
		}

		// Validate category
		if (faqData.category) {
			if (faqData.category.length < 2) {
				errors.push('Category must be at least 2 characters long')
			} else if (faqData.category.length > 50) {
				errors.push('Category must be less than 50 characters long')
			} else if (!/^[a-zA-Z0-9\s&-]+$/.test(faqData.category)) {
				errors.push('Category can only contain letters, numbers, spaces, ampersands, and hyphens')
			}
		}

		// Validate tags
		if (faqData.tags) {
			if (!Array.isArray(faqData.tags)) {
				errors.push('Tags must be an array')
			} else if (faqData.tags.length > this.config.maxTags) {
				errors.push(`Cannot have more than ${this.config.maxTags} tags`)
			} else {
				faqData.tags.forEach((tag, index) => {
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

		// Validate order
		if (faqData.order !== undefined) {
			if (typeof faqData.order !== 'number' || faqData.order < 1) {
				errors.push('Order must be a positive number')
			}
		}

		// Validate view counts
		if (faqData.views !== undefined && (typeof faqData.views !== 'number' || faqData.views < 0)) {
			errors.push('Views must be a non-negative number')
		}

		if (faqData.helpful !== undefined && (typeof faqData.helpful !== 'number' || faqData.helpful < 0)) {
			errors.push('Helpful count must be a non-negative number')
		}

		if (faqData.unhelpful !== undefined && (typeof faqData.unhelpful !== 'number' || faqData.unhelpful < 0)) {
			errors.push('Unhelpful count must be a non-negative number')
		}

		// Validate dates
		if (faqData.publishedAt && !(faqData.publishedAt instanceof Date)) {
			errors.push('Published date must be a valid Date object')
		}

		if (faqData.createdAt && !(faqData.createdAt instanceof Date)) {
			errors.push('Created date must be a valid Date object')
		}

		if (faqData.updatedAt && !(faqData.updatedAt instanceof Date)) {
			errors.push('Updated date must be a valid Date object')
		}

		// Validate meta
		if (faqData.meta) {
			if (faqData.meta.title && typeof faqData.meta.title !== 'string') {
				errors.push('Meta title must be a string')
			} else if (faqData.meta.title && (faqData.meta.title.length < 10 || faqData.meta.title.length > 60)) {
				errors.push('Meta title must be between 10 and 60 characters')
			}

			if (faqData.meta.description && typeof faqData.meta.description !== 'string') {
				errors.push('Meta description must be a string')
			} else if (faqData.meta.description && (faqData.meta.description.length < 50 || faqData.meta.description.length > 160)) {
				errors.push('Meta description must be between 50 and 160 characters')
			}

			if (faqData.meta.keywords && !Array.isArray(faqData.meta.keywords)) {
				errors.push('Meta keywords must be an array')
			} else if (faqData.meta.keywords) {
				faqData.meta.keywords.forEach((keyword, index) => {
					if (typeof keyword !== 'string' || keyword.length < 2) {
						errors.push(`Meta keyword at index ${index} must be a string with at least 2 characters`)
					}
				})
			}

			if (faqData.meta.robots && typeof faqData.meta.robots !== 'string') {
				errors.push('Meta robots must be a string')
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
	validateCreate(faqData: CreateFAQRequest): { isValid: boolean; errors: string[] } {
		const schema = z.object({
			question: z.string().min(5).max(this.config.maxQuestionLength),
			answer: z.string().min(10).max(this.config.maxAnswerLength),
			category: z.string().min(2).max(50).regex(/^[a-zA-Z0-9\s&-]+$/).optional(),
			tags: z.array(z.string().min(2).max(50)).max(this.config.maxTags).default([]),
			active: z.boolean().default(true),
			featured: z.boolean().default(false),
			order: z.number().positive().optional(),
			meta: z.object({
				title: z.string().min(10).max(60).optional(),
				description: z.string().min(50).max(160).optional(),
				keywords: z.array(z.string().min(2)).default([]),
				robots: z.string().optional()
			}).optional()
		})

		try {
			schema.parse(faqData)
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
	validateUpdate(updateData: UpdateFAQRequest): { isValid: boolean; errors: string[] } {
		const schema = z.object({
			question: z.string().min(5).max(this.config.maxQuestionLength).optional(),
			answer: z.string().min(10).max(this.config.maxAnswerLength).optional(),
			category: z.string().min(2).max(50).regex(/^[a-zA-Z0-9\s&-]+$/).optional(),
			tags: z.array(z.string().min(2).max(50)).max(this.config.maxTags).optional(),
			active: z.boolean().optional(),
			featured: z.boolean().optional(),
			order: z.number().positive().optional(),
			meta: z.object({
				title: z.string().min(10).max(60).optional(),
				description: z.string().min(50).max(160).optional(),
				keywords: z.array(z.string().min(2)).optional(),
				robots: z.string().optional()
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
	 * Validate reorder request
	 */
	validateReorder(faqIds: string[]): { isValid: boolean; errors: string[] } {
		const errors: string[] = []

		if (!Array.isArray(faqIds)) {
			errors.push('FAQ IDs must be an array')
			return { isValid: false, errors }
		}

		if (faqIds.length === 0) {
			errors.push('FAQ IDs array cannot be empty')
		}

		faqIds.forEach((id, index) => {
			if (typeof id !== 'string' || id.length < 5) {
				errors.push(`FAQ ID at index ${index} must be a valid string`)
			}
		})

		return {
			isValid: errors.length === 0,
			errors
		}
	}

	/**
	 * Validate page options
	 */
	validatePageOptions(options: any): { isValid: boolean; errors: string[] } {
		const errors: string[] = []

		if (options.page !== undefined && (typeof options.page !== 'number' || options.page < 1)) {
			errors.push('Page must be a positive number')
		}

		if (options.limit !== undefined && (typeof options.limit !== 'number' || options.limit < 1 || options.limit > 100)) {
			errors.push('Limit must be a number between 1 and 100')
		}

		return {
			isValid: errors.length === 0,
			errors
		}
	}

	/**
	 * Generate excerpt from answer
	 */
	generateExcerpt(answer: string, maxLength: number = 150): string {
		const plainText = answer.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim()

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
	 * Check for duplicate FAQ by question
	 */
	isDuplicateQuestion(newQuestion: string, existingFAQs: FAQItem[]): boolean {
		const newSlug = this.generateSlug(newQuestion)
		return existingFAQs.some(faq => this.generateSlug(faq.question) === newSlug)
	}

	/**
	 * Generate slug from question
	 */
	generateSlug(question: string): string {
		return question
			.toLowerCase()
			.replace(/[^a-z0-9\s-]/g, '')
			.replace(/\s+/g, '-')
			.replace(/-+/g, '-')
			.trim()
	}

	/**
	 * Validate category
	 */
	validateCategory(category: string): boolean {
		return category.length >= 2 && category.length <= 50 && /^[a-zA-Z0-9\s&-]+$/.test(category)
	}

	/**
	 * Validate tags
	 */
	validateTags(tags: string[]): boolean {
		if (!Array.isArray(tags)) return false
		if (tags.length > this.config.maxTags) return false

		return tags.every(tag =>
			tag.length >= 2 &&
			tag.length <= 50 &&
			/^[a-zA-Z0-9\s-]+$/.test(tag)
		)
	}

	/**
	 * Generate category suggestions based on question content
	 */
	generateCategorySuggestions(question: string): string[] {
		const questionLower = question.toLowerCase()
		const categoryKeywords: Record<string, string[]> = {
			'General': ['what', 'how', 'when', 'where', 'why', 'who', 'general', 'basic', 'getting started'],
			'Technical': ['technical', 'code', 'programming', 'development', 'bug', 'error', 'api', 'integration'],
			'Billing': ['billing', 'payment', 'price', 'cost', 'invoice', 'refund', 'subscription', 'plan'],
			'Account': ['account', 'profile', 'login', 'password', 'signup', 'registration', 'settings'],
			'Security': ['security', 'privacy', 'authentication', 'authorization', 'encryption', 'data protection'],
			'Features': ['features', 'functionality', 'capabilities', 'options', 'settings', 'configuration'],
			'Support': ['support', 'help', 'assistance', 'contact', 'customer service', 'troubleshooting']
		}

		const suggestions: string[] = []
		for (const [category, keywords] of Object.entries(categoryKeywords)) {
			if (keywords.some(keyword => questionLower.includes(keyword))) {
				suggestions.push(category)
			}
		}

		return suggestions.length > 0 ? suggestions : ['General']
	}

	/**
	 * Generate tag suggestions based on question content
	 */
	generateTagSuggestions(question: string, answer: string): string[] {
		const content = (question + ' ' + answer).toLowerCase()
		const tagKeywords: Record<string, string[]> = {
			'getting-started': ['getting started', 'beginner', 'new', 'first time', 'introduction'],
			'troubleshooting': ['troubleshooting', 'problem', 'issue', 'error', 'fix', 'solution'],
			'billing': ['billing', 'payment', 'price', 'cost', 'invoice', 'refund'],
			'security': ['security', 'privacy', 'authentication', 'authorization', 'encryption'],
			'account': ['account', 'profile', 'login', 'password', 'signup', 'settings'],
			'api': ['api', 'integration', 'development', 'programming', 'code'],
			'features': ['features', 'functionality', 'capabilities', 'options'],
			'support': ['support', 'help', 'assistance', 'contact'],
			'mobile': ['mobile', 'app', 'ios', 'android', 'smartphone'],
			'desktop': ['desktop', 'computer', 'laptop', 'pc', 'mac'],
			'web': ['web', 'website', 'browser', 'online', 'internet'],
			'data': ['data', 'information', 'storage', 'backup', 'export'],
			'performance': ['performance', 'speed', 'optimization', 'fast', 'slow'],
			'compatibility': ['compatible', 'compatibility', 'version', 'update', 'upgrade']
		}

		const suggestions: string[] = []
		for (const [tag, keywords] of Object.entries(tagKeywords)) {
			if (keywords.some(keyword => content.includes(keyword))) {
				suggestions.push(tag)
			}
		}

		return suggestions.slice(0, 10) // Limit to 10 suggestions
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
	 * Check for question quality
	 */
	validateQuestionQuality(question: string): { isValid: boolean; suggestions: string[] } {
		const suggestions: string[] = []

		// Check for minimum length
		if (question.length < 10) {
			suggestions.push('Question is too short. Please provide more details.')
		}

		// Check for maximum length
		if (question.length > 200) {
			suggestions.push('Question is too long. Please be more concise.')
		}

		// Check for question words
		const questionWords = ['what', 'how', 'when', 'where', 'why', 'who', 'which', 'can', 'could', 'should', 'would', 'is', 'are', 'do', 'does', 'did']
		const startsWithQuestionWord = questionWords.some(word => question.toLowerCase().startsWith(word))

		if (!startsWithQuestionWord) {
			suggestions.push('Consider starting your question with words like "How", "What", or "When".')
		}

		// Check for question mark
		if (!question.includes('?')) {
			suggestions.push('Please end your question with a question mark.')
		}

		// Check for all caps
		if (question === question.toUpperCase()) {
			suggestions.push('Please avoid using all capital letters.')
		}

		return {
			isValid: suggestions.length === 0,
			suggestions
		}
	}

	/**
	 * Check for answer quality
	 */
	validateAnswerQuality(answer: string): { isValid: boolean; suggestions: string[] } {
		const suggestions: string[] = []

		// Check for minimum length
		if (answer.length < 20) {
			suggestions.push('Answer is too short. Please provide more detailed information.')
		}

		// Check for maximum length
		if (answer.length > 2000) {
			suggestions.push('Answer is too long. Please be more concise.')
		}

		// Check for structure
		const hasParagraphs = answer.split('\n\n').length > 1
		const hasLists = answer.includes('-') || answer.includes('*') || answer.includes('1.')
		const hasFormatting = answer.includes('<strong>') || answer.includes('<em>') || answer.includes('<code>')

		if (!hasParagraphs && answer.length > 200) {
			suggestions.push('Consider breaking your answer into paragraphs for better readability.')
		}

		if (!hasLists && answer.length > 300) {
			suggestions.push('Consider using bullet points or numbered lists to organize information.')
		}

		// Check for helpful content
		const helpfulPhrases = ['step by step', 'follow these steps', 'here\'s how', 'you can', 'try this', 'solution', 'fix']
		const hasHelpfulContent = helpfulPhrases.some(phrase => answer.toLowerCase().includes(phrase))

		if (!hasHelpfulContent) {
			suggestions.push('Consider including actionable steps or solutions in your answer.')
		}

		return {
			isValid: suggestions.length === 0,
			suggestions
		}
	}
}