export interface TestimonialModuleConfig {
	storagePath: string
	imagePath: string
	maxContentLength: number
	maxRoleLength: number
	maxCompanyLength: number
	enableRatings: boolean
	enableCategories: boolean
	enableFeatured: boolean
	enableVerification: boolean
	enableVideo: boolean
}

export interface TestimonialFilters {
	page?: number
	limit?: number
	author?: string
	company?: string
	rating?: number
	featured?: boolean
	category?: string
	verified?: boolean
	sortBy?: 'publishedAt' | 'createdAt' | 'updatedAt' | 'author' | 'rating' | 'company'
	sortOrder?: 'asc' | 'desc'
	dateFrom?: Date
	dateTo?: Date
}

export interface TestimonialStats {
	total: number
	featured: number
	verified: number
	averageRating: number
	categories: Record<string, number>
	companies: Record<string, number>
	thisMonth: number
	thisWeek: number
	today: number
	ratingDistribution: {
		1: number
		2: number
		3: number
		4: number
		5: number
	}
}

export interface TestimonialSearchOptions {
	limit?: number
	fields?: ('author' | 'content' | 'company' | 'role' | 'category')[]
	fuzzy?: boolean
	threshold?: number
}

export interface TestimonialRelatedOptions {
	limit?: number
	byCompany?: boolean
	byCategory?: boolean
	byRating?: boolean
	minScore?: number
}

export interface TestimonialMedia {
	type: 'image' | 'video' | 'audio'
	url: string
	title?: string
	description?: string
	duration?: number
	thumbnail?: string
}

export interface TestimonialVerification {
	verified: boolean
	verifiedAt?: Date
	verifiedBy?: string
	method: 'email' | 'linkedin' | 'manual' | 'third-party'
	evidence?: string[]
}

export interface TestimonialBackup {
	version: string
	createdAt: Date
	testimonials: TestimonialData[]
	settings: TestimonialModuleConfig
	stats: TestimonialStats
}

interface TestimonialData {
	id: string
	author: string
	email?: string
	role: string
	company: string
	content: string
	rating?: number
	category?: string
	featured: boolean
	verified: boolean
	image?: string
	media?: TestimonialMedia[]
	verification?: TestimonialVerification
	tags: string[]
	publishedAt: Date
	updatedAt: Date
	createdAt: Date
	expiresAt?: Date
	source?: 'direct' | 'email' | 'form' | 'import' | 'api'
	metadata?: {
		ip?: string
		userAgent?: string
		referrer?: string
		campaign?: string
	}
	meta: {
		title?: string
		description?: string
		keywords?: string[]
		robots?: string
		ogImage?: string
	}
}