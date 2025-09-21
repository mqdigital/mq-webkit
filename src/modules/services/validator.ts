import { z } from 'zod'
import type { Service, CreateServiceRequest, UpdateServiceRequest } from '../../types/models.js'
import type { ServiceModuleConfig, ServiceFeature, ServicePricing } from './types.js'

export class ServiceValidator {
	constructor(private config: ServiceModuleConfig) {}

	/**
	 * Validate a complete service
	 */
	validate(serviceData: Partial<Service>): { isValid: boolean; errors: string[] } {
		const errors: string[] = []

		// Validate required fields for creation
		if (!serviceData.name) {
			errors.push('Name is required')
		} else if (serviceData.name.length < 2) {
			errors.push('Name must be at least 2 characters long')
		} else if (serviceData.name.length > 100) {
			errors.push('Name must be less than 100 characters long')
		}

		if (!serviceData.slug) {
			errors.push('Slug is required')
		} else if (serviceData.slug.length < 2) {
			errors.push('Slug must be at least 2 characters long')
		} else if (serviceData.slug.length > 100) {
			errors.push('Slug must be less than 100 characters long')
		} else if (!/^[a-z0-9-]+$/.test(serviceData.slug)) {
			errors.push('Slug can only contain lowercase letters, numbers, and hyphens')
		}

		if (!serviceData.description) {
			errors.push('Description is required')
		} else if (serviceData.description.length < 10) {
			errors.push('Description must be at least 10 characters long')
		} else if (serviceData.description.length > this.config.maxDescriptionLength) {
			errors.push(`Description must be less than ${this.config.maxDescriptionLength} characters long`)
		}

		if (!serviceData.overview) {
			errors.push('Overview is required')
		} else if (serviceData.overview.length < 20) {
			errors.push('Overview must be at least 20 characters long')
		} else if (serviceData.overview.length > this.config.maxOverviewLength) {
			errors.push(`Overview must be less than ${this.config.maxOverviewLength} characters long`)
		}

		// Validate category
		if (serviceData.category) {
			if (serviceData.category.length < 2) {
				errors.push('Category must be at least 2 characters long')
			} else if (serviceData.category.length > 50) {
				errors.push('Category must be less than 50 characters long')
			} else if (!/^[a-zA-Z0-9\s&-]+$/.test(serviceData.category)) {
				errors.push('Category can only contain letters, numbers, spaces, ampersands, and hyphens')
			}
		}

		// Validate features
		if (serviceData.features) {
			if (!Array.isArray(serviceData.features)) {
				errors.push('Features must be an array')
			} else {
				serviceData.features.forEach((feature, index) => {
					if (!feature.title) {
						errors.push(`Feature title at index ${index} is required`)
					} else if (feature.title.length < 2) {
						errors.push(`Feature title "${feature.title}" must be at least 2 characters long`)
					} else if (feature.title.length > 100) {
						errors.push(`Feature title "${feature.title}" must be less than 100 characters long`)
					}

					if (!feature.description) {
						errors.push(`Feature description at index ${index} is required`)
					} else if (feature.description.length < 5) {
						errors.push(`Feature description at index ${index} must be at least 5 characters long`)
					} else if (feature.description.length > 500) {
						errors.push(`Feature description at index ${index} must be less than 500 characters long`)
					}

					if (typeof feature.included !== 'boolean') {
						errors.push(`Feature included flag at index ${index} must be a boolean`)
					}
				})
			}
		}

		// Validate pricing
		if (serviceData.pricing) {
			if (!Array.isArray(serviceData.pricing)) {
				errors.push('Pricing must be an array')
			} else {
				serviceData.pricing.forEach((pricing, index) => {
					if (!pricing.name) {
						errors.push(`Pricing name at index ${index} is required`)
					} else if (pricing.name.length < 2) {
						errors.push(`Pricing name "${pricing.name}" must be at least 2 characters long`)
					} else if (pricing.name.length > 50) {
						errors.push(`Pricing name "${pricing.name}" must be less than 50 characters long`)
					}

					if (typeof pricing.price !== 'number' || pricing.price < 0) {
						errors.push(`Pricing price at index ${index} must be a non-negative number`)
					}

					if (!pricing.currency) {
						errors.push(`Pricing currency at index ${index} is required`)
					} else if (!/^[A-Z]{3}$/.test(pricing.currency)) {
						errors.push(`Pricing currency at index ${index} must be a 3-letter currency code`)
					}

					if (!['one-time', 'monthly', 'yearly'].includes(pricing.billingCycle)) {
						errors.push(`Pricing billing cycle at index ${index} must be one of: one-time, monthly, yearly`)
					}

					if (!Array.isArray(pricing.features) || pricing.features.length === 0) {
						errors.push(`Pricing features at index ${index} must be a non-empty array`)
					}

					pricing.features.forEach((feature, featureIndex) => {
						if (typeof feature !== 'string' || feature.length < 2) {
							errors.push(`Pricing feature at index ${index}.${featureIndex} must be a string with at least 2 characters`)
						}
					})
				})
			}
		}

		// Validate image URL
		if (serviceData.image && serviceData.image.length > 0) {
			try {
				new URL(serviceData.image)
			} catch {
				if (!serviceData.image.startsWith('/')) {
					errors.push('Image must be a valid URL or start with "/" for relative paths')
				}
			}
		}

		// Validate images array
		if (serviceData.images) {
			if (!Array.isArray(serviceData.images)) {
				errors.push('Images must be an array')
			} else {
				serviceData.images.forEach((image, index) => {
					try {
						new URL(image)
					} catch {
						if (!image.startsWith('/')) {
							errors.push(`Image URL at index ${index} must be a valid URL or start with "/" for relative paths`)
						}
					}
				})
			}
		}

		// Validate tags
		if (serviceData.tags) {
			if (!Array.isArray(serviceData.tags)) {
				errors.push('Tags must be an array')
			} else {
				serviceData.tags.forEach((tag, index) => {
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
		if (serviceData.order !== undefined) {
			if (typeof serviceData.order !== 'number' || serviceData.order < 1) {
				errors.push('Order must be a positive number')
			}
		}

		// Validate dates
		if (serviceData.publishedAt && !(serviceData.publishedAt instanceof Date)) {
			errors.push('Published date must be a valid Date object')
		}

		if (serviceData.createdAt && !(serviceData.createdAt instanceof Date)) {
			errors.push('Created date must be a valid Date object')
		}

		if (serviceData.updatedAt && !(serviceData.updatedAt instanceof Date)) {
			errors.push('Updated date must be a valid Date object')
		}

		// Validate meta
		if (serviceData.meta) {
			if (serviceData.meta.title && typeof serviceData.meta.title !== 'string') {
				errors.push('Meta title must be a string')
			} else if (serviceData.meta.title && (serviceData.meta.title.length < 10 || serviceData.meta.title.length > 60)) {
				errors.push('Meta title must be between 10 and 60 characters')
			}

			if (serviceData.meta.description && typeof serviceData.meta.description !== 'string') {
				errors.push('Meta description must be a string')
			} else if (serviceData.meta.description && (serviceData.meta.description.length < 50 || serviceData.meta.description.length > 160)) {
				errors.push('Meta description must be between 50 and 160 characters')
			}

			if (serviceData.meta.keywords && !Array.isArray(serviceData.meta.keywords)) {
				errors.push('Meta keywords must be an array')
			} else if (serviceData.meta.keywords) {
				serviceData.meta.keywords.forEach((keyword, index) => {
					if (typeof keyword !== 'string' || keyword.length < 2) {
						errors.push(`Meta keyword at index ${index} must be a string with at least 2 characters`)
					}
				})
			}

			if (serviceData.meta.robots && typeof serviceData.meta.robots !== 'string') {
				errors.push('Meta robots must be a string')
			}

			if (serviceData.meta.ogImage && typeof serviceData.meta.ogImage !== 'string') {
				errors.push('Meta OG image must be a string')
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
	validateCreate(serviceData: CreateServiceRequest): { isValid: boolean; errors: string[] } {
		const schema = z.object({
			name: z.string().min(2).max(100),
			slug: z.string().min(2).max(100).regex(/^[a-z0-9-]+$/),
			description: z.string().min(10).max(this.config.maxDescriptionLength),
			overview: z.string().min(20).max(this.config.maxOverviewLength),
			category: z.string().min(2).max(50).regex(/^[a-zA-Z0-9\s&-]+$/).optional(),
			features: z.array(z.object({
				title: z.string().min(2).max(100),
				description: z.string().min(5).max(500),
				included: z.boolean(),
				icon: z.string().optional()
			})).default([]),
			pricing: z.array(z.object({
				name: z.string().min(2).max(50),
				price: z.number().nonnegative(),
				currency: z.string().length(3),
				billingCycle: z.enum(['one-time', 'monthly', 'yearly']),
				description: z.string().optional(),
				features: z.array(z.string().min(2)),
				popular: z.boolean().default(false)
			})).default([]),
			active: z.boolean().default(true),
			featured: z.boolean().default(false),
			order: z.number().positive().optional(),
			image: z.string().url().or(z.string().startsWith('/')).optional(),
			images: z.array(z.string().url().or(z.string().startsWith('/'))).default([]),
			tags: z.array(z.string().min(2).max(50)).default([]),
			meta: z.object({
				title: z.string().min(10).max(60).optional(),
				description: z.string().min(50).max(160).optional(),
				keywords: z.array(z.string().min(2)).default([]),
				robots: z.string().optional(),
				ogImage: z.string().optional()
			}).optional()
		})

		try {
			schema.parse(serviceData)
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
	validateUpdate(updateData: UpdateServiceRequest): { isValid: boolean; errors: string[] } {
		const schema = z.object({
			name: z.string().min(2).max(100).optional(),
			slug: z.string().min(2).max(100).regex(/^[a-z0-9-]+$/).optional(),
			description: z.string().min(10).max(this.config.maxDescriptionLength).optional(),
			overview: z.string().min(20).max(this.config.maxOverviewLength).optional(),
			category: z.string().min(2).max(50).regex(/^[a-zA-Z0-9\s&-]+$/).optional(),
			features: z.array(z.object({
				title: z.string().min(2).max(100),
				description: z.string().min(5).max(500),
				included: z.boolean(),
				icon: z.string().optional()
			})).optional(),
			pricing: z.array(z.object({
				name: z.string().min(2).max(50),
				price: z.number().nonnegative(),
				currency: z.string().length(3),
				billingCycle: z.enum(['one-time', 'monthly', 'yearly']),
				description: z.string().optional(),
				features: z.array(z.string().min(2)),
				popular: z.boolean().default(false)
			})).optional(),
			active: z.boolean().optional(),
			featured: z.boolean().optional(),
			order: z.number().positive().optional(),
			image: z.string().url().or(z.string().startsWith('/')).optional(),
			images: z.array(z.string().url().or(z.string().startsWith('/'))).optional(),
			tags: z.array(z.string().min(2).max(50)).optional(),
			meta: z.object({
				title: z.string().min(10).max(60).optional(),
				description: z.string().min(50).max(160).optional(),
				keywords: z.array(z.string().min(2)).optional(),
				robots: z.string().optional(),
				ogImage: z.string().optional()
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
	 * Validate feature
	 */
	validateFeature(feature: Partial<ServiceFeature>): { isValid: boolean; errors: string[] } {
		const schema = z.object({
			title: z.string().min(2).max(100),
			description: z.string().min(5).max(500),
			included: z.boolean(),
			icon: z.string().optional()
		})

		try {
			schema.parse(feature)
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
	 * Validate pricing
	 */
	validatePricing(pricing: Partial<ServicePricing>): { isValid: boolean; errors: string[] } {
		const schema = z.object({
			name: z.string().min(2).max(50),
			price: z.number().nonnegative(),
			currency: z.string().length(3),
			billingCycle: z.enum(['one-time', 'monthly', 'yearly']),
			description: z.string().optional(),
			features: z.array(z.string().min(2)),
			popular: z.boolean().default(false)
		})

		try {
			schema.parse(pricing)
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
	validateReorder(serviceIds: string[]): { isValid: boolean; errors: string[] } {
		const errors: string[] = []

		if (!Array.isArray(serviceIds)) {
			errors.push('Service IDs must be an array')
			return { isValid: false, errors }
		}

		if (serviceIds.length === 0) {
			errors.push('Service IDs array cannot be empty')
		}

		serviceIds.forEach((id, index) => {
			if (typeof id !== 'string' || id.length < 5) {
				errors.push(`Service ID at index ${index} must be a valid string`)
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
	 * Generate excerpt from description
	 */
	generateExcerpt(description: string, maxLength: number = 150): string {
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
	 * Check for duplicate service by slug
	 */
	isDuplicateSlug(newSlug: string, existingServices: Service[]): boolean {
		return existingServices.some(service => service.slug === newSlug)
	}

	/**
	 * Validate currency code
	 */
	validateCurrencyCode(currency: string): boolean {
		const commonCurrencies = ['USD', 'EUR', 'GBP', 'CAD', 'AUD', 'JPY', 'CNY', 'INR']
		return commonCurrencies.includes(currency.toUpperCase())
	}

	/**
	 * Generate slug from name
	 */
	generateSlug(name: string): string {
		return name
			.toLowerCase()
			.replace(/[^a-z0-9\s-]/g, '')
			.replace(/\s+/g, '-')
			.replace(/-+/g, '-')
			.trim()
	}

	/**
	 * Validate service category
	 */
	validateCategory(category: string): boolean {
		return category.length >= 2 && category.length <= 50 && /^[a-zA-Z0-9\s&-]+$/.test(category)
	}

	/**
	 * Generate feature suggestions based on category
	 */
	generateFeatureSuggestions(category: string): string[] {
		const categoryFeatures: Record<string, string[]> = {
			'development': [
				'Custom Development',
				'Code Review',
				'Deployment',
				'Maintenance',
				'Technical Support',
				'Scalability',
				'Performance Optimization'
			],
			'design': [
				'UI/UX Design',
				'Wireframing',
				'Prototyping',
				'Brand Identity',
				'Responsive Design',
				'User Research',
				'Design Systems'
			],
			'marketing': [
				'SEO Optimization',
				'Content Strategy',
				'Social Media Management',
				'Email Marketing',
				'Analytics',
				'Campaign Management',
				'Brand Strategy'
			],
			'consulting': [
				'Strategy Planning',
				'Business Analysis',
				'Process Optimization',
				'Training',
				'Reporting',
				'Risk Assessment',
				'Project Management'
			],
			'default': [
				'Expert Consultation',
				'Quality Assurance',
				'Timely Delivery',
				'24/7 Support',
				'Flexible Pricing',
				'Custom Solutions',
				'Professional Service'
			]
		}

		const categoryLower = category.toLowerCase()
		for (const [key, features] of Object.entries(categoryFeatures)) {
			if (categoryLower.includes(key)) {
				return features
			}
		}

		return categoryFeatures.default
	}

	/**
	 * Generate pricing suggestions based on category
	 */
	generatePricingSuggestions(category: string): Array<{ name: string; price: number; features: string[] }> {
		const categoryPricing: Record<string, Array<{ name: string; price: number; features: string[] }>> = {
			'development': [
				{ name: 'Basic', price: 1000, features: ['5 pages', 'Responsive design', 'Basic SEO'] },
				{ name: 'Professional', price: 2500, features: ['15 pages', 'Advanced features', 'SEO optimization', 'Analytics'] },
				{ name: 'Enterprise', price: 5000, features: ['Unlimited pages', 'Custom features', 'Priority support', 'Maintenance'] }
			],
			'design': [
				{ name: 'Logo Design', price: 500, features: ['3 concepts', 'Unlimited revisions', 'Source files'] },
				{ name: 'Brand Identity', price: 1500, features: ['Logo + Branding', 'Style guide', 'Business cards'] },
				{ name: 'Complete Design', price: 3000, features: ['Full branding', 'Marketing materials', 'Website design'] }
			],
			'marketing': [
				{ name: 'Basic Package', price: 800, features: ['SEO audit', 'Social media setup', 'Basic analytics'] },
				{ name: 'Growth Package', price: 2000, features: ['Full SEO', 'Content creation', 'Campaign management'] },
				{ name: 'Premium Package', price: 4000, features: ['Comprehensive marketing', 'Advanced analytics', 'Strategy consulting'] }
			],
			'consulting': [
				{ name: 'Consultation', price: 200, features: ['1 hour session', 'Basic advice', 'Follow-up email'] },
				{ name: 'Analysis', price: 1000, features: ['Deep analysis', 'Detailed report', 'Recommendations'] },
				{ name: 'Full Service', price: 3000, features: ['Complete analysis', 'Implementation', 'Ongoing support'] }
			]
		}

		const categoryLower = category.toLowerCase()
		for (const [key, pricing] of Object.entries(categoryPricing)) {
			if (categoryLower.includes(key)) {
				return pricing
			}
		}

		return [
			{ name: 'Basic', price: 500, features: ['Standard features', 'Email support'] },
			{ name: 'Professional', price: 1500, features: ['Advanced features', 'Priority support', 'Customization'] },
			{ name: 'Premium', price: 3000, features: ['Everything included', '24/7 support', 'White-glove service'] }
		]
	}
}