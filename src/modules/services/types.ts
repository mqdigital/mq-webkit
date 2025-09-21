export interface ServiceModuleConfig {
	storagePath: string
	imagePath: string
	maxDescriptionLength: number
	maxOverviewLength: number
	enableCategories: boolean
	enableFeatures: boolean
	enablePricing: boolean
	enableOrdering: boolean
	enableFeatured: boolean
}

export interface ServiceFilters {
	page?: number
	limit?: number
	category?: string
	featured?: boolean
	active?: boolean
	sortBy?: 'name' | 'createdAt' | 'updatedAt' | 'order' | 'price'
	sortOrder?: 'asc' | 'desc'
	dateFrom?: Date
	dateTo?: Date
}

export interface ServiceStats {
	total: number
	active: number
	inactive: number
	featured: number
	categories: Record<string, number>
	thisMonth: number
	thisWeek: number
	today: number
}

export interface ServiceSearchOptions {
	limit?: number
	fields?: ('name' | 'description' | 'overview' | 'features' | 'category')[]
	fuzzy?: boolean
	threshold?: number
}

export interface ServiceFeature {
	id: string
	title: string
	description: string
	included: boolean
	icon?: string
}

export interface ServicePricing {
	id: string
	name: string
	price: number
	currency: string
	billingCycle: 'one-time' | 'monthly' | 'yearly'
	description?: string
	features: string[]
	popular?: boolean
}

export interface ServiceBackup {
	version: string
	createdAt: Date
	services: ServiceData[]
	settings: ServiceModuleConfig
	stats: ServiceStats
}

interface ServiceData {
	id: string
	name: string
	slug: string
	description: string
	overview: string
	category?: string
	features: ServiceFeature[]
	pricing: ServicePricing[]
	active: boolean
	featured: boolean
	order: number
	image: string
	images: string[]
	tags: string[]
	publishedAt: Date
	updatedAt: Date
	createdAt: Date
	meta: {
		title?: string
		description?: string
		keywords?: string[]
		robots?: string
		ogImage?: string
	}
}