// Core Entity Types

export interface WebsiteProject {
	id: string
	name: string
	description: string
	version: string
	createdAt: Date
	updatedAt: Date
	modules: Module[]
	config: ProjectConfig
}

export interface Module {
	id: string
	name: string
	version: string
	description: string
	type: ModuleType
	dependencies: string[]
	config: ModuleConfig
	templates: Template[]
	apiEndpoints: ApiEndpoint[]
}

export enum ModuleType {
	BLOG = 'blog',
	CASE_STUDIES = 'case-studies',
	PROJECTS = 'projects',
	TESTIMONIALS = 'testimonials'
}

export interface ProjectConfig {
	siteName: string
	siteDescription: string
	siteUrl: string
	author: string
	theme: ThemeConfig
	seo: SeoConfig
	navigation: NavigationConfig
}

export interface ThemeConfig {
	primaryColor: string
	secondaryColor: string
	fontFamily: string
	darkMode: boolean
	daisyTheme: string
}

export interface SeoConfig {
	title: string
	description: string
	keywords: string[]
	ogImage: string
	twitterHandle: string
}

export interface NavigationConfig {
	header: NavigationItem[]
	footer: NavigationItem[]
	mobile: NavigationItem[]
}

export interface NavigationItem {
	id: string
	label: string
	href: string
	icon: string
	children?: NavigationItem[]
	order: number
}

export interface ModuleConfig {
	enabled: boolean
	settings: Record<string, any>
	customizations: Record<string, any>
}

// Content Entity Types

export interface BlogPost {
	id: string
	slug: string
	title: string
	content: string
	excerpt: string
	author: string
	publishedAt: Date
	updatedAt: Date
	featured: boolean
	category: string
	tags: string[]
	image: string
	status: PostStatus
}

export enum PostStatus {
	DRAFT = 'draft',
	PUBLISHED = 'published',
	ARCHIVED = 'archived'
}

export interface CaseStudy {
	id: string
	slug: string
	title: string
	client: string
	industry: string
	challenge: string
	solution: string
	results: string
	technologies: string[]
	duration: string
	image: string
	featured: boolean
	publishedAt: Date
	status: PostStatus
}

export interface Project {
	id: string
	slug: string
	title: string
	description: string
	technologies: string[]
	githubUrl: string
	liveUrl: string
	image: string
	featured: boolean
	completedAt: Date
	status: ProjectStatus
}

export enum ProjectStatus {
	IN_PROGRESS = 'in-progress',
	COMPLETED = 'completed',
	ON_HOLD = 'on-hold'
}

export interface Testimonial {
	id: string
	clientName: string
	clientCompany: string
	clientRole: string
	content: string
	rating: number
	featured: boolean
	approved: boolean
	createdAt: Date
}

export interface TeamMember {
	id: string
	name: string
	role: string
	bio: string
	photo: string
	email: string
	socials: SocialLinks
	department: string
	manager: string
	order: number
}

export interface SocialLinks {
	twitter?: string
	linkedin?: string
	github?: string
	website?: string
}

export interface Service {
	id: string
	name: string
	description: string
	icon: string
	featured: boolean
	order: number
	pricing?: PricingInfo
}

export interface PricingInfo {
	type: PricingType
	price: number
	currency: string
	interval?: string
	features: string[]
}

export enum PricingType {
	FIXED = 'fixed',
	HOURLY = 'hourly',
	PACKAGE = 'package'
}

export interface FAQItem {
	id: string
	question: string
	answer: string
	category: string
	order: number
}

// API Entity Types

export interface ApiEndpoint {
	path: string
	method: HttpMethod
	handler: string
	schema: object
	auth: boolean
}

export enum HttpMethod {
	GET = 'GET',
	POST = 'POST',
	PUT = 'PUT',
	DELETE = 'DELETE'
}

export interface ApiRequest {
	params: Record<string, any>
	query: Record<string, any>
	body: Record<string, any>
	headers: Record<string, string>
}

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
}

export interface PaginationInfo {
	page: number
	limit: number
	total: number
	pages: number
}

export interface ApiError {
	code: string
	message: string
	details?: Record<string, any>
}

// Template Entity Types

export interface Template {
	name: string
	type: string
	source: string
	destination: string
	variables: Record<string, any>
	dependencies: string[]
}

// CLI Entity Types

export interface CliCommand {
	name: string
	description: string
	handler: string
	options: CliOption[]
	arguments: CliArgument[]
}

export interface CliOption {
	name: string
	description: string
	type: string
	required: boolean
	default?: any
}

export interface CliArgument {
	name: string
	description: string
	type: string
	required: boolean
}

// Type Guards and Validators

export function isWebsiteProject(obj: any): obj is WebsiteProject {
	return (
		typeof obj.id === 'string' &&
		typeof obj.name === 'string' &&
		typeof obj.description === 'string' &&
		typeof obj.version === 'string' &&
		obj.createdAt instanceof Date &&
		obj.updatedAt instanceof Date &&
		Array.isArray(obj.modules) &&
		typeof obj.config === 'object'
	)
}

export function isModule(obj: any): obj is Module {
	return (
		typeof obj.id === 'string' &&
		typeof obj.name === 'string' &&
		typeof obj.version === 'string' &&
		typeof obj.description === 'string' &&
		Object.values(ModuleType).includes(obj.type) &&
		Array.isArray(obj.dependencies) &&
		typeof obj.config === 'object'
	)
}

export function isValidModuleType(type: string): type is ModuleType {
	return Object.values(ModuleType).includes(type as ModuleType)
}

export function isValidProjectStatus(status: string): status is ProjectStatus {
	return Object.values(ProjectStatus).includes(status as ProjectStatus)
}

export function isValidPostStatus(status: string): status is PostStatus {
	return Object.values(PostStatus).includes(status as PostStatus)
}

// Utility Types

export type DeepPartial<T> = {
	[P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P]
}

export type Optional<T, K extends keyof T> = Omit<T, K> & Partial<Pick<T, K>>

export type RequiredFields<T, K extends keyof T> = T & Required<Pick<T, K>>