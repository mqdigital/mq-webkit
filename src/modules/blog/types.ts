export interface BlogModuleConfig {
	storagePath: string
	imagePath: string
	defaultAuthor: string
	maxExcerptLength: number
	enableComments: boolean
	enableRss: boolean
	enableCategories: boolean
	enableTags: boolean
}

export interface BlogPostFilters {
	page?: number
	limit?: number
	category?: string
	tags?: string[]
	author?: string
	status?: 'draft' | 'published' | 'archived'
	featured?: boolean
	search?: string
	sortBy?: 'publishedAt' | 'createdAt' | 'updatedAt' | 'title'
	sortOrder?: 'asc' | 'desc'
	dateFrom?: Date
	dateTo?: Date
}

export interface BlogPostStats {
	total: number
	published: number
	draft: number
	archived: number
	featured: number
	categories: Record<string, number>
	tags: Record<string, number>
	authors: Record<string, number>
	thisMonth: number
	thisWeek: number
	today: number
}

export interface BlogSearchOptions {
	limit?: number
	fields?: ('title' | 'content' | 'excerpt' | 'tags')[]
	fuzzy?: boolean
	threshold?: number
}

export interface BlogRelatedPostsOptions {
	limit?: number
	byCategory?: boolean
	byTags?: boolean
	byAuthor?: boolean
	minScore?: number
}

export interface BlogRSSItem {
	title: string
	description: string
	link: string
	guid: string
	pubDate: Date
	author?: string
	category?: string[]
	tags?: string[]
	content?: string
	enclosure?: {
		url: string
		length: number
		type: string
	}
}

export interface BlogRSSConfig {
	title: string
	description: string
	link: string
	language?: string
	copyright?: string
	managingEditor?: string
	webMaster?: string
	category?: string
	ttl?: number
	image?: {
		url: string
		title: string
		link: string
		width?: number
		height?: number
	}
}

export interface BlogComment {
	id: string
	postId: string
	author: string
	email: string
	content: string
	createdAt: Date
	updatedAt: Date
	parentId?: string
	status: 'pending' | 'approved' | 'spam' | 'deleted'
	ip?: string
	userAgent?: string
	replyTo?: BlogComment[]
	replies?: BlogComment[]
}

export interface BlogCommentFilters {
	postId?: string
	status?: 'pending' | 'approved' | 'spam' | 'deleted'
	author?: string
	email?: string
	dateFrom?: Date
	dateTo?: Date
	parentId?: string | null
	page?: number
	limit?: number
	sortBy?: 'createdAt' | 'updatedAt'
	sortOrder?: 'asc' | 'desc'
}

export interface BlogAnalytics {
	views: number
	uniqueViews: number
	comments: number
	shares: number
	likes: number
	readTime: number
	bounceRate: number
	popularPosts: Array<{
		id: string
		title: string
		views: number
		engagement: number
	}>
	dailyStats: Array<{
		date: Date
		views: number
		comments: number
		shares: number
	}>
	categoriesPerformance: Record<string, {
		views: number
		posts: number
		engagement: number
	}>
	authorsPerformance: Record<string, {
		views: number
		posts: number
		engagement: number
	}>
}

export interface BlogBackup {
	version: string
	createdAt: Date
	posts: BlogPostData[]
	settings: BlogModuleConfig
	stats: BlogPostStats
}

interface BlogPostData {
	id: string
	title: string
	slug: string
	content: string
	excerpt: string
	author: string
	publishedAt: Date
	updatedAt: Date
	createdAt: Date
	featured: boolean
	category: string
	tags: string[]
	image: string
	status: 'draft' | 'published' | 'archived'
	meta: {
		title?: string
		description?: string
		keywords?: string[]
		robots?: string
		ogImage?: string
	}
}