export interface CaseStudyModuleConfig {
	storagePath: string
	imagePath: string
	maxDescriptionLength: number
	maxChallengeLength: number
	maxSolutionLength: number
	maxResultsLength: number
	enableCategories: boolean
	enableIndustries: boolean
	enableTechnologies: boolean
	enableResults: boolean
	defaultDuration: string
	enableClientInfo: boolean
}

export interface CaseStudyFilters {
	page?: number
	limit?: number
	industry?: string
	client?: string
	technology?: string
	featured?: boolean
	status?: 'draft' | 'published' | 'archived'
	category?: string
	sortBy?: 'publishedAt' | 'createdAt' | 'updatedAt' | 'title' | 'duration'
	sortOrder?: 'asc' | 'desc'
	dateFrom?: Date
	dateTo?: Date
}

export interface CaseStudyStats {
	total: number
	published: number
	draft: number
	archived: number
	featured: number
	industries: Record<string, number>
	technologies: Record<string, number>
	categories: Record<string, number>
	thisMonth: number
	thisWeek: number
	today: number
}

export interface CaseStudySearchOptions {
	limit?: number
	fields?: ('title' | 'client' | 'challenge' | 'solution' | 'results' | 'technologies')[]
	fuzzy?: boolean
	threshold?: number
}

export interface CaseStudyRelatedOptions {
	limit?: number
	byIndustry?: boolean
	byTechnology?: boolean
	byClient?: boolean
	minScore?: number
}

export interface CaseStudyResult {
	id: string
	title: string
	client: string
	industry: string
	challenge: string
	solution: string
	results: string
	technologies: string[]
	duration: string
	teamSize: number
	budget?: string
	website?: string
	testimonial?: {
		quote: string
		author: string
		position: string
		company: string
	}
}

export interface CaseStudyBackup {
	version: string
	createdAt: Date
	caseStudies: CaseStudyData[]
	settings: CaseStudyModuleConfig
	stats: CaseStudyStats
}

interface CaseStudyData {
	id: string
	title: string
	slug: string
	client: string
	industry: string
	category: string
	challenge: string
	solution: string
	results: string
	technologies: string[]
	duration: string
	teamSize: number
	budget?: string
	website?: string
	featured: boolean
	image: string
	images: string[]
	tags: string[]
	status: 'draft' | 'published' | 'archived'
	publishedAt: Date
	updatedAt: Date
	createdAt: Date
	testimonial?: {
		quote: string
		author: string
		position: string
		company: string
		avatar?: string
	}
	meta: {
		title?: string
		description?: string
		keywords?: string[]
		robots?: string
		ogImage?: string
	}
}