export interface FAQModuleConfig {
	storagePath: string
	maxQuestionLength: number
	maxAnswerLength: number
	enableCategories: boolean
	enableTags: boolean
	enableSearch: boolean
	enableOrdering: boolean
	enableActiveToggle: boolean
	maxCategories: number
	maxTags: number
}

export interface FAQFilters {
	page?: number
	limit?: number
	category?: string
	tag?: string
	active?: boolean
	featured?: boolean
	sortBy?: 'order' | 'question' | 'createdAt' | 'updatedAt'
	sortOrder?: 'asc' | 'desc'
	dateFrom?: Date
	dateTo?: Date
}

export interface FAQStats {
	total: number
	active: number
	inactive: number
	featured: number
	categories: Record<string, number>
	tags: Record<string, number>
	thisMonth: number
	thisWeek: number
	today: number
}

export interface FAQSearchOptions {
	limit?: number
	fields?: ('question' | 'answer' | 'category' | 'tags')[]
	fuzzy?: boolean
	threshold?: number
}

export interface FAQItem {
	id: string
	question: string
	answer: string
	category?: string
	tags: string[]
	active: boolean
	featured: boolean
	order: number
	views: number
	helpful: number
	unhelpful: number
	publishedAt: Date
	updatedAt: Date
	createdAt: Date
	meta: {
		title?: string
		description?: string
		keywords?: string[]
		robots?: string
	}
}

export interface CreateFAQRequest {
	question: string
	answer: string
	category?: string
	tags?: string[]
	active?: boolean
	featured?: boolean
	order?: number
	meta?: {
		title?: string
		description?: string
		keywords?: string[]
		robots?: string
	}
}

export interface UpdateFAQRequest {
	question?: string
	answer?: string
	category?: string
	tags?: string[]
	active?: boolean
	featured?: boolean
	order?: number
	meta?: {
		title?: string
		description?: string
		keywords?: string[]
		robots?: string
	}
}

export interface FAQBackup {
	version: string
	createdAt: Date
	items: FAQItem[]
	settings: FAQModuleConfig
	stats: FAQStats
}

export interface FAQCategory {
	name: string
	count: number
	description?: string
}

export interface FAQTag {
	name: string
	count: number
}