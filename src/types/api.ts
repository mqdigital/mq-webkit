// API Request and Response Types
export interface ApiResponse<T = any> {
	data: T
	meta: ApiResponseMeta
	errors?: ApiError[]
}

export interface ApiResponseMeta {
	status: number
	message: string
	timestamp: Date
	pagination?: PaginationInfo
	requestId?: string
	version?: string
}

export interface ApiError {
	code: string
	message: string
	details?: Record<string, any>
	stack?: string
}

export interface PaginationInfo {
	page: number
	limit: number
	total: number
	pages: number
	hasNext: boolean
	hasPrev: boolean
	next?: string
	prev?: string
}

// Project API Types
export interface CreateProjectRequest {
	name: string
	description: string
	template?: string
	config?: Partial<ProjectConfig>
}

export interface CreateProjectResponse {
	project: WebsiteProject
	status: 'created' | 'exists'
}

export interface UpdateProjectRequest {
	name?: string
	description?: string
	config?: Partial<ProjectConfig>
}

export interface DeleteProjectResponse {
	success: boolean
	message: string
	removedFiles?: string[]
}

// Module API Types
export interface InstallModuleRequest {
	moduleId: string
	config?: ModuleConfig
}

export interface InstallModuleResponse {
	module: Module
	installed: boolean
	changes: string[]
	conflicts?: string[]
}

export interface UninstallModuleResponse {
	success: boolean
	removedFiles: string[]
	message: string
	warnings?: string[]
}

export interface GetModulesResponse {
	modules: Module[]
	available: Module[]
	compatibility?: {
		compatible: string[]
		incompatible: string[]
		requires: Record<string, string[]>
	}
}

// Blog API Types
export interface GetBlogPostsQuery {
	page?: number
	limit?: number
	category?: string
	tags?: string[]
	featured?: boolean
	search?: string
	author?: string
	status?: PostStatus
	sortBy?: 'publishedAt' | 'title' | 'author'
	sortOrder?: 'asc' | 'desc'
}

export interface GetBlogPostsResponse {
	posts: BlogPost[]
	pagination: PaginationInfo
	filters: {
		categories: string[]
		tags: string[]
		authors: string[]
		statuses: PostStatus[]
	}
}

export interface CreateBlogPostRequest {
	title: string
	content: string
	excerpt?: string
	author: string
	category?: string
	tags?: string[]
	featured?: boolean
	image?: string
	publishedAt?: Date
	status?: PostStatus
}

export interface UpdateBlogPostRequest {
	title?: string
	content?: string
	excerpt?: string
	category?: string
	tags?: string[]
	featured?: boolean
	image?: string
	status?: PostStatus
}

export interface GetBlogPostResponse {
	post: BlogPost
	related: BlogPost[]
	seo?: {
		title: string
		description: string
		keywords: string[]
	}
}

// Case Studies API Types
export interface GetCaseStudiesQuery {
	page?: number
	limit?: number
	industry?: string
	featured?: boolean
	technologies?: string[]
	search?: string
	sortBy?: 'publishedAt' | 'client' | 'industry'
	sortOrder?: 'asc' | 'desc'
}

export interface GetCaseStudiesResponse {
	caseStudies: CaseStudy[]
	pagination: PaginationInfo
	filters: {
		industries: string[]
		technologies: string[]
	}
}

export interface GetCaseStudyResponse {
	caseStudy: CaseStudy
	related: CaseStudy[]
}

// Projects API Types
export interface GetPortfolioProjectsQuery {
	page?: number
	limit?: number
	technologies?: string[]
	status?: ProjectStatus
	featured?: boolean
	search?: string
	sortBy?: 'completedAt' | 'title' | 'status'
	sortOrder?: 'asc' | 'desc'
}

export interface GetPortfolioProjectsResponse {
	projects: Project[]
	pagination: PaginationInfo
	filters: {
		technologies: string[]
		statuses: ProjectStatus[]
	}
}

// Testimonials API Types
export interface GetTestimonialsQuery {
	page?: number
	limit?: number
	featured?: boolean
	rating?: number
	approved?: boolean
	client?: string
	sortBy?: 'createdAt' | 'rating' | 'client'
	sortOrder?: 'asc' | 'desc'
}

export interface GetTestimonialsResponse {
	testimonials: Testimonial[]
	pagination: PaginationInfo
	statistics: {
		total: number
		averageRating: number
		approved: number
		featured: number
	}
}

// Team API Types
export interface GetTeamQuery {
	department?: string
	manager?: string
	search?: string
	order?: 'name' | 'role' | 'department'
	includeReports?: boolean
}

export interface GetTeamResponse {
	members: TeamMember[]
	departments: string[]
	managers: TeamMember[]
	organization?: {
		levels: number
		totalMembers: number
		departments: { [key: string]: number }
	}
}

export interface GetTeamMemberResponse {
	member: TeamMember
	reports: TeamMember[]
	peers: TeamMember[]
	manager?: TeamMember
}

// Services API Types
export interface GetServicesQuery {
	featured?: boolean
	category?: string
	pricingType?: PricingType
	sortBy?: 'order' | 'name' | 'price'
	sortOrder?: 'asc' | 'desc'
}

export interface GetServicesResponse {
	services: Service[]
	categories: string[]
	pricingTypes: PricingType[]
}

// FAQ API Types
export interface GetFaqQuery {
	category?: string
	search?: string
	sortBy?: 'order' | 'question' | 'category'
	sortOrder?: 'asc' | 'desc'
}

export interface GetFaqResponse {
	items: FAQItem[]
	categories: string[]
	total: number
}

// Navigation API Types
export interface GetNavigationResponse {
	navigation: NavigationItem[]
	type: 'header' | 'footer' | 'mobile'
	editable?: boolean
}

// Config API Types
export interface GetConfigResponse {
	config: ProjectConfig
	theme: ThemeConfig
	seo: SeoConfig
	customizations?: Record<string, any>
}

export interface UpdateConfigRequest {
	config?: Partial<ProjectConfig>
	theme?: Partial<ThemeConfig>
	seo?: Partial<SeoConfig>
}

// Search API Types
export interface SearchQuery {
	q: string
	type?: 'blog' | 'case-studies' | 'projects' | 'services' | 'team'
	limit?: number
	offset?: number
	filters?: Record<string, any>
}

export interface SearchResponse {
	results: {
		blog: BlogPost[]
		caseStudies: CaseStudy[]
		projects: Project[]
		services: Service[]
		team: TeamMember[]
	}
	total: number
	query: string
	timing: number
	suggestions?: string[]
}

// Helper Functions API Types
export interface GetFeaturedQuery {
	type: 'blog' | 'case-studies' | 'projects' | 'testimonials'
	limit?: number
	category?: string
	industry?: string
}

export interface GetFeaturedResponse {
	items: (BlogPost | CaseStudy | Project | Testimonial)[]
	type: string
	total: number
}

export interface GetRecentQuery {
	type: 'blog' | 'case-studies' | 'projects'
	limit?: number
	category?: string
}

export interface GetRecentResponse {
	items: (BlogPost | CaseStudy | Project)[]
	type: string
	total: number
}

export interface GetByCategoryResponse {
	items: (BlogPost | CaseStudy | Project)[]
	category: string
	type: string
	total: number
}

// Statistics API Types
export interface ContentStatsResponse {
	blog: {
		total: number
		published: number
		drafts: number
		featured: number
		categories: { [key: string]: number }
	}
	caseStudies: {
		total: number
		published: number
		featured: number
		industries: { [key: string]: number }
	}
	projects: {
		total: number
		completed: number
		inProgress: number
		onHold: number
		featured: number
		technologies: { [key: string]: number }
	}
	testimonials: {
		total: number
		approved: number
		featured: number
		averageRating: number
	}
	generatedAt: Date
}

// RSS Feed API Types
export interface RssFeedQuery {
	limit?: number
	category?: string
	featured?: boolean
	format?: 'rss' | 'atom' | 'json'
}

export interface RssFeedResponse {
	feed: string
	format: string
	title: string
	description: string
	link: string
	items: RssFeedItem[]
	generatedAt: Date
}

export interface RssFeedItem {
	title: string
	description: string
	link: string
	pubDate: Date
	guid: string
	author?: string
	category?: string[]
	enclosure?: {
		url: string
		length: number
		type: string
	}
}

// Webhook Types
export interface WebhookEvent {
	type: string
	payload: any
	timestamp: Date
	signature?: string
	id: string
}

export interface WebhookResponse {
	success: boolean
	message: string
	processedAt: Date
}

// Error Response Types
export interface ValidationError {
	field: string
	message: string
	value?: any
	constraints?: string[]
}

export interface ConflictError {
	resource: string
	field: string
	value: any
	existingId?: string
}

export interface RateLimitError {
	limit: number
	remaining: number
	reset: Date
	window: string
}

// Import the required types from models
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
	PricingType,
	PostStatus,
	ProjectStatus
} from './models'