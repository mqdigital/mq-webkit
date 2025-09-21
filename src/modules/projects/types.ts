export interface ProjectModuleConfig {
	storagePath: string
	imagePath: string
	maxDescriptionLength: number
	maxOverviewLength: number
	enableCategories: boolean
	enableTechnologies: boolean
	enableFeatures: boolean
	enableRepository: boolean
	enableDocumentation: boolean
	defaultStatus: 'planning' | 'in-progress' | 'completed' | 'on-hold' | 'cancelled'
}

export interface ProjectFilters {
	page?: number
	limit?: number
	category?: string
	technology?: string
	status?: 'planning' | 'in-progress' | 'completed' | 'on-hold' | 'cancelled'
	featured?: boolean
	client?: string
	sortBy?: 'publishedAt' | 'createdAt' | 'updatedAt' | 'title' | 'startDate' | 'endDate'
	sortOrder?: 'asc' | 'desc'
	dateFrom?: Date
	dateTo?: Date
}

export interface ProjectStats {
	total: number
	planning: number
	inProgress: number
	completed: number
	onHold: number
	cancelled: number
	featured: number
	categories: Record<string, number>
	technologies: Record<string, number>
	clients: Record<string, number>
	thisMonth: number
	thisWeek: number
	today: number
}

export interface ProjectSearchOptions {
	limit?: number
	fields?: ('title' | 'description' | 'overview' | 'features' | 'technologies')[]
	fuzzy?: boolean
	threshold?: number
}

export interface ProjectRelatedOptions {
	limit?: number
	byCategory?: boolean
	byTechnology?: boolean
	byClient?: boolean
	byStatus?: boolean
	minScore?: number
}

export interface ProjectFeature {
	id: string
	title: string
	description: string
	status: 'planned' | 'in-progress' | 'completed' | 'deferred'
	priority: 'low' | 'medium' | 'high' | 'critical'
	completedAt?: Date
}

export interface ProjectTimeline {
	date: Date
	title: string
	description: string
	type: 'milestone' | 'event' | 'update'
}

export interface ProjectTeam {
	id: string
	name: string
	role: string
	avatar?: string
	email?: string
	responsibilities: string[]
}

export interface ProjectRepository {
	url: string
	platform: 'github' | 'gitlab' | 'bitbucket' | 'other'
	type: 'public' | 'private'
	stars?: number
	forks?: number
	language?: string
	lastCommit?: Date
}

export interface ProjectDocumentation {
	url: string
	type: 'readme' | 'wiki' | 'docs' | 'api' | 'guide'
	title: string
	description?: string
}

export interface ProjectBackup {
	version: string
	createdAt: Date
	projects: ProjectData[]
	settings: ProjectModuleConfig
	stats: ProjectStats
}

interface ProjectData {
	id: string
	title: string
	slug: string
	description: string
	overview: string
	category: string
	technologies: string[]
	features: ProjectFeature[]
	status: 'planning' | 'in-progress' | 'completed' | 'on-hold' | 'cancelled'
	startDate?: Date
	endDate?: Date
	client?: string
	budget?: string
	repository?: ProjectRepository
	documentation?: ProjectDocumentation[]
	team?: ProjectTeam[]
	timeline?: ProjectTimeline[]
	featured: boolean
	image: string
	images: string[]
	tags: string[]
	publishedAt: Date
	updatedAt: Date
	createdAt: Date
	demoUrl?: string
	testUrl?: string
	meta: {
		title?: string
		description?: string
		keywords?: string[]
		robots?: string
		ogImage?: string
	}
}