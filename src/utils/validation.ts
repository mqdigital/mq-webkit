import { z } from 'zod'
import type {
	WebsiteProject,
	Module,
	BlogPost,
	CaseStudy,
	Project,
	Testimonial,
	TeamMember,
	Service,
	FAQItem,
	NavigationItem,
	ProjectConfig,
	ThemeConfig,
	SeoConfig,
	ModuleConfig,
	PricingInfo,
	PostStatus,
	ProjectStatus,
	ModuleType,
	PricingType,
	HttpMethod,
	SocialLinks
} from '../types/models'
import type { ApiError } from '../types/api'

// Define enums locally to avoid circular imports
enum PricingType {
	FIXED = 'fixed',
	HOURLY = 'hourly',
	PACKAGE = 'package'
}

enum ModuleType {
	BLOG = 'blog',
	CASE_STUDIES = 'case-studies',
	PROJECTS = 'projects',
	TESTIMONIALS = 'testimonials'
}

enum PostStatus {
	DRAFT = 'draft',
	PUBLISHED = 'published',
	ARCHIVED = 'archived'
}

enum ProjectStatus {
	IN_PROGRESS = 'in-progress',
	COMPLETED = 'completed',
	ON_HOLD = 'on-hold'
}

enum HttpMethod {
	GET = 'GET',
	POST = 'POST',
	PUT = 'PUT',
	DELETE = 'DELETE'
}

// Validation Error Types
export interface ValidationError {
	field: string
	message: string
	value?: any
	constraints?: string[]
}

export interface ValidationResult {
	isValid: boolean
	errors: ValidationError[]
	data?: any
}

// Zod Schemas
const socialLinksSchema = z.object({
	twitter: z.string().url().optional(),
	linkedin: z.string().url().optional(),
	github: z.string().url().optional(),
	website: z.string().url().optional()
})

const pricingInfoSchema = z.object({
	type: z.nativeEnum(PricingType),
	price: z.number().positive(),
	currency: z.string().min(3).max(3),
	interval: z.string().optional(),
	features: z.array(z.string()).max(20)
})

const navigationItemSchema = z.object({
	id: z.string().min(1).max(50),
	label: z.string().min(1).max(50),
	href: z.string().url(),
	icon: z.string().min(1).max(50),
	children: z.array(z.lazy(() => navigationItemSchema)).optional(),
	order: z.number().int().min(0).max(999)
})

const seoConfigSchema = z.object({
	title: z.string().min(1).max(60),
	description: z.string().min(1).max(160),
	keywords: z.array(z.string()).max(10),
	ogImage: z.string().url(),
	twitterHandle: z.string().min(1).max(15).optional()
})

const themeConfigSchema = z.object({
	primaryColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
	secondaryColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
	fontFamily: z.string().min(1).max(50),
	darkMode: z.boolean(),
	daisyTheme: z.string().min(1).max(50)
})

const moduleConfigSchema = z.object({
	enabled: z.boolean(),
	settings: z.record(z.any()),
	customizations: z.record(z.any())
})

const projectConfigSchema = z.object({
	siteName: z.string().min(1).max(100),
	siteDescription: z.string().min(10).max(500),
	siteUrl: z.string().url(),
	author: z.string().min(1).max(100),
	theme: themeConfigSchema,
	seo: seoConfigSchema,
	navigation: z.object({
		header: z.array(navigationItemSchema),
		footer: z.array(navigationItemSchema),
		mobile: z.array(navigationItemSchema)
	})
})

const moduleSchema = z.object({
	id: z.string().min(1).max(50).regex(/^[a-z0-9-]+$/),
	name: z.string().min(3).max(50),
	version: z.string().regex(/^\d+\.\d+\.\d+$/),
	description: z.string().min(10).max(500),
	type: z.nativeEnum(ModuleType),
	dependencies: z.array(z.string()),
	config: moduleConfigSchema,
	templates: z.array(z.object({
		name: z.string(),
		type: z.string(),
		source: z.string(),
		destination: z.string(),
		variables: z.record(z.any()),
		dependencies: z.array(z.string())
	})),
	apiEndpoints: z.array(z.object({
		path: z.string(),
		method: z.nativeEnum(HttpMethod),
		handler: z.string(),
		schema: z.object({}),
		auth: z.boolean()
	}))
})

const websiteProjectSchema = z.object({
	id: z.string().min(1).max(50),
	name: z.string().min(3).max(50).regex(/^[a-zA-Z0-9-]+$/),
	description: z.string().min(10).max(500),
	version: z.string().regex(/^\d+\.\d+\.\d+$/),
	createdAt: z.date(),
	updatedAt: z.date(),
	modules: z.array(moduleSchema),
	config: projectConfigSchema
})

const blogPostSchema = z.object({
	id: z.string().min(1).max(50),
	slug: z.string().min(3).max(50).regex(/^[a-z0-9-]+$/),
	title: z.string().min(1).max(100),
	content: z.string().min(1),
	excerpt: z.string().min(10).max(300).optional(),
	author: z.string().min(1).max(100),
	publishedAt: z.date(),
	updatedAt: z.date(),
	featured: z.boolean(),
	category: z.string().min(1).max(50),
	tags: z.array(z.string()).max(10),
	image: z.string().url().optional(),
	status: z.nativeEnum(PostStatus)
})

const caseStudySchema = z.object({
	id: z.string().min(1).max(50),
	slug: z.string().min(3).max(50).regex(/^[a-z0-9-]+$/),
	title: z.string().min(1).max(100),
	client: z.string().min(1).max(100),
	industry: z.string().min(1).max(50),
	challenge: z.string().min(10),
	solution: z.string().min(10),
	results: z.string().min(10),
	technologies: z.array(z.string()).max(10),
	duration: z.string().min(1).max(50),
	image: z.string().url().optional(),
	featured: z.boolean(),
	publishedAt: z.date(),
	status: z.nativeEnum(PostStatus)
})

const projectSchema = z.object({
	id: z.string().min(1).max(50),
	slug: z.string().min(3).max(50).regex(/^[a-z0-9-]+$/),
	title: z.string().min(1).max(100),
	description: z.string().min(10).max(500),
	technologies: z.array(z.string()).max(10),
	githubUrl: z.string().url().optional(),
	liveUrl: z.string().url().optional(),
	image: z.string().url().optional(),
	featured: z.boolean(),
	completedAt: z.date(),
	status: z.nativeEnum(ProjectStatus)
})

const testimonialSchema = z.object({
	id: z.string().min(1).max(50),
	clientName: z.string().min(1).max(100),
	clientCompany: z.string().min(1).max(100),
	clientRole: z.string().min(1).max(100),
	content: z.string().min(10).max(1000),
	rating: z.number().int().min(1).max(5),
	featured: z.boolean(),
	approved: z.boolean(),
	createdAt: z.date()
})

const teamMemberSchema = z.object({
	id: z.string().min(1).max(50),
	name: z.string().min(1).max(100),
	role: z.string().min(1).max(100),
	bio: z.string().min(10).max(1000),
	photo: z.string().url().optional(),
	email: z.string().email(),
	socials: socialLinksSchema,
	department: z.string().min(1).max(50),
	manager: z.string().min(1).max(50).optional(),
	order: z.number().int().min(0).max(999)
})

const serviceSchema = z.object({
	id: z.string().min(1).max(50),
	name: z.string().min(1).max(100),
	description: z.string().min(10).max(500),
	icon: z.string().min(1).max(50),
	featured: z.boolean(),
	order: z.number().int().min(0).max(999),
	pricing: pricingInfoSchema.optional()
})

const faqItemSchema = z.object({
	id: z.string().min(1).max(50),
	question: z.string().min(1).max(200),
	answer: z.string().min(1).max(1000),
	category: z.string().min(1).max(50),
	order: z.number().int().min(0).max(999)
})

// Validation Functions
export function validateWebsiteProject(data: any): ValidationResult {
	try {
		const validated = websiteProjectSchema.parse(data)
		return {
			isValid: true,
			errors: [],
			data: validated
		}
	} catch (error) {
		if (error instanceof z.ZodError) {
			return {
				isValid: false,
				errors: error.errors.map(err => ({
					field: err.path.join('.'),
					message: err.message,
					value: err.data,
					constraints: [err.code]
				}))
			}
		}
		return {
			isValid: false,
			errors: [{
				field: 'unknown',
				message: 'Unknown validation error',
				value: data
			}]
		}
	}
}

export function validateModule(data: any): ValidationResult {
	try {
		const validated = moduleSchema.parse(data)
		return {
			isValid: true,
			errors: [],
			data: validated
		}
	} catch (error) {
		if (error instanceof z.ZodError) {
			return {
				isValid: false,
				errors: error.errors.map(err => ({
					field: err.path.join('.'),
					message: err.message,
					value: err.data,
					constraints: [err.code]
				}))
			}
		}
		return {
			isValid: false,
			errors: [{
				field: 'unknown',
				message: 'Unknown validation error',
				value: data
			}]
		}
	}
}

export function validateBlogPost(data: any): ValidationResult {
	try {
		const validated = blogPostSchema.parse(data)
		return {
			isValid: true,
			errors: [],
			data: validated
		}
	} catch (error) {
		if (error instanceof z.ZodError) {
			return {
				isValid: false,
				errors: error.errors.map(err => ({
					field: err.path.join('.'),
					message: err.message,
					value: err.data,
					constraints: [err.code]
				}))
			}
		}
		return {
			isValid: false,
			errors: [{
				field: 'unknown',
				message: 'Unknown validation error',
				value: data
			}]
		}
	}
}

export function validateCaseStudy(data: any): ValidationResult {
	try {
		const validated = caseStudySchema.parse(data)
		return {
			isValid: true,
			errors: [],
			data: validated
		}
	} catch (error) {
		if (error instanceof z.ZodError) {
			return {
				isValid: false,
				errors: error.errors.map(err => ({
					field: err.path.join('.'),
					message: err.message,
					value: err.data,
					constraints: [err.code]
				}))
			}
		}
		return {
			isValid: false,
			errors: [{
				field: 'unknown',
				message: 'Unknown validation error',
				value: data
			}]
		}
	}
}

export function validateProject(data: any): ValidationResult {
	try {
		const validated = projectSchema.parse(data)
		return {
			isValid: true,
			errors: [],
			data: validated
		}
	} catch (error) {
		if (error && typeof error === 'object' && 'errors' in error && Array.isArray(error.errors)) {
			return {
				isValid: false,
				errors: error.errors.map((err: any) => ({
					field: err.path?.join('.') || 'unknown',
					message: err.message || 'Unknown validation error',
					value: err.data,
					constraints: err.code ? [err.code] : []
				}))
			}
		}
		return {
			isValid: false,
			errors: [{
				field: 'unknown',
				message: 'Unknown validation error',
				value: data
			}]
		}
	}
}

export function validateTestimonial(data: any): ValidationResult {
	try {
		const validated = testimonialSchema.parse(data)
		return {
			isValid: true,
			errors: [],
			data: validated
		}
	} catch (error) {
		if (error instanceof z.ZodError) {
			return {
				isValid: false,
				errors: error.errors.map(err => ({
					field: err.path.join('.'),
					message: err.message,
					value: err.data,
					constraints: [err.code]
				}))
			}
		}
		return {
			isValid: false,
			errors: [{
				field: 'unknown',
				message: 'Unknown validation error',
				value: data
			}]
		}
	}
}

export function validateTeamMember(data: any): ValidationResult {
	try {
		const validated = teamMemberSchema.parse(data)
		return {
			isValid: true,
			errors: [],
			data: validated
		}
	} catch (error) {
		if (error instanceof z.ZodError) {
			return {
				isValid: false,
				errors: error.errors.map(err => ({
					field: err.path.join('.'),
					message: err.message,
					value: err.data,
					constraints: [err.code]
				}))
			}
		}
		return {
			isValid: false,
			errors: [{
				field: 'unknown',
				message: 'Unknown validation error',
				value: data
			}]
		}
	}
}

export function validateService(data: any): ValidationResult {
	try {
		const validated = serviceSchema.parse(data)
		return {
			isValid: true,
			errors: [],
			data: validated
		}
	} catch (error) {
		if (error instanceof z.ZodError) {
			return {
				isValid: false,
				errors: error.errors.map(err => ({
					field: err.path.join('.'),
					message: err.message,
					value: err.data,
					constraints: [err.code]
				}))
			}
		}
		return {
			isValid: false,
			errors: [{
				field: 'unknown',
				message: 'Unknown validation error',
				value: data
			}]
		}
	}
}

export function validateFAQItem(data: any): ValidationResult {
	try {
		const validated = faqItemSchema.parse(data)
		return {
			isValid: true,
			errors: [],
			data: validated
		}
	} catch (error) {
		if (error instanceof z.ZodError) {
			return {
				isValid: false,
				errors: error.errors.map(err => ({
					field: err.path.join('.'),
					message: err.message,
					value: err.data,
					constraints: [err.code]
				}))
			}
		}
		return {
			isValid: false,
			errors: [{
				field: 'unknown',
				message: 'Unknown validation error',
				value: data
			}]
		}
	}
}

export function validateProjectConfig(data: any): ValidationResult {
	try {
		const validated = projectConfigSchema.parse(data)
		return {
			isValid: true,
			errors: [],
			data: validated
		}
	} catch (error) {
		if (error instanceof z.ZodError) {
			return {
				isValid: false,
				errors: error.errors.map(err => ({
					field: err.path.join('.'),
					message: err.message,
					value: err.data,
					constraints: [err.code]
				}))
			}
		}
		return {
			isValid: false,
			errors: [{
				field: 'unknown',
				message: 'Unknown validation error',
				value: data
			}]
		}
	}
}

// Utility Functions
export function sanitizeHtml(input: string): string {
	return input
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;')
		.replace(/'/g, '&#39;')
}

export function generateSlug(text: string): string {
	return text
		.toLowerCase()
		.replace(/[^a-z0-9\s-]/g, '')
		.replace(/\s+/g, '-')
		.replace(/-+/g, '-')
		.trim()
}

export function validateEmail(email: string): boolean {
	const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
	return emailRegex.test(email)
}

export function validateUrl(url: string): boolean {
	try {
		new URL(url)
		return true
	} catch {
		return false
	}
}

export function validateProjectName(name: string): boolean {
	const nameRegex = /^[a-zA-Z0-9-]{3,50}$/
	return nameRegex.test(name)
}

export function validateModuleId(id: string): boolean {
	const idRegex = /^[a-z0-9-]{1,50}$/
	return idRegex.test(id)
}

// Error Code Mappings
export const ErrorCodes = {
	VALIDATION_ERROR: 'VALIDATION_ERROR',
	NOT_FOUND: 'NOT_FOUND',
	UNAUTHORIZED: 'UNAUTHORIZED',
	FORBIDDEN: 'FORBIDDEN',
	CONFLICT: 'CONFLICT',
	INTERNAL_ERROR: 'INTERNAL_ERROR',
	RATE_LIMIT_EXCEEDED: 'RATE_LIMIT_EXCEEDED',
	INVALID_INPUT: 'INVALID_INPUT',
	MISSING_REQUIRED_FIELD: 'MISSING_REQUIRED_FIELD',
	INVALID_FORMAT: 'INVALID_FORMAT',
	DUPLICATE_ENTRY: 'DUPLICATE_ENTRY'
} as const

export function createError(
	code: keyof typeof ErrorCodes,
	message: string,
	details?: Record<string, any>
): ApiError {
	return {
		code: ErrorCodes[code],
		message,
		details
	}
}