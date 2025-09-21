import { json } from '@sveltejs/kit'
import type { RequestEvent } from '@sveltejs/kit'
import { createError, ErrorCodes } from '../../utils/validation'
import type {
	ApiResponse,
	GetFeaturedRequest,
	GetFeaturedResponse,
	GetRecentRequest,
	GetRecentResponse,
	GetByCategoryRequest,
	GetByCategoryResponse,
	Project,
	BlogPost,
	CaseStudy,
	Service,
	Testimonial
} from '../../types/api'

// Helper function to create standardized API response
function createApiResponse<T>(
	data: T,
	status: number = 200,
	message: string = 'Success',
	errors?: any[]
): Response {
	const response: ApiResponse<T> = {
		data,
		meta: {
			status,
			message,
			timestamp: new Date()
		},
		errors
	}

	return json(response, { status })
}

// Helper function to handle errors
function handleApiError(error: unknown): Response {
	console.error('API Error:', error)

	if (error instanceof Error) {
		switch (error.name) {
			case 'NotFoundError':
				return createApiResponse(
					null,
					404,
					'Resource not found',
					[createError('NOT_FOUND', error.message)]
				)
			case 'ConflictError':
				return createApiResponse(
					null,
					409,
					'Conflict',
					[createError('CONFLICT', error.message)]
				)
			case 'ValidationError':
				return createApiResponse(
					null,
					400,
					'Validation failed',
					[createError('VALIDATION_ERROR', error.message)]
				)
			default:
				return createApiResponse(
					null,
					500,
					'Internal server error',
					[createError('INTERNAL_ERROR', 'An unexpected error occurred')]
				)
		}
	}

	return createApiResponse(
		null,
		500,
		'Internal server error',
		[createError('INTERNAL_ERROR', 'An unexpected error occurred')]
	)
}

// Mock data generators
function generateMockProjects(count: number): Project[] {
	return Array.from({ length: count }, (_, i) => ({
		id: `project-${i + 1}`,
		slug: `project-${i + 1}`,
		title: `Project ${i + 1}`,
		description: `Description for project ${i + 1}`,
		technologies: ['SvelteKit', 'Tailwind CSS', 'TypeScript'],
		githubUrl: `https://github.com/example/project-${i + 1}`,
		liveUrl: `https://project-${i + 1}.example.com`,
		image: `/images/projects/project-${i + 1}.jpg`,
		featured: i < 3, // First 3 projects are featured
		completedAt: new Date(Date.now() - (i * 7 * 24 * 60 * 60 * 1000)), // Weekly intervals
		status: 'completed'
	}))
}

function generateMockBlogPosts(count: number): BlogPost[] {
	return Array.from({ length: count }, (_, i) => ({
		id: `post-${i + 1}`,
		slug: `blog-post-${i + 1}`,
		title: `Blog Post ${i + 1}`,
		content: `Content for blog post ${i + 1}`,
		excerpt: `Excerpt for blog post ${i + 1}`,
		author: 'John Doe',
		publishedAt: new Date(Date.now() - (i * 3 * 24 * 60 * 60 * 1000)), // 3-day intervals
		updatedAt: new Date(Date.now() - (i * 3 * 24 * 60 * 60 * 1000)),
		featured: i < 2, // First 2 posts are featured
		category: i % 2 === 0 ? 'Technology' : 'Design',
		tags: ['blog', 'post', i % 2 === 0 ? 'tech' : 'design'],
		image: `/images/blog/post-${i + 1}.jpg`,
		status: 'published'
	}))
}

function generateMockCaseStudies(count: number): CaseStudy[] {
	return Array.from({ length: count }, (_, i) => ({
		id: `case-study-${i + 1}`,
		slug: `case-study-${i + 1}`,
		title: `Case Study ${i + 1}`,
		client: `Client ${i + 1}`,
		industry: ['Technology', 'E-commerce', 'Healthcare', 'Finance'][i % 4],
		challenge: `Challenge description for case study ${i + 1}`,
		solution: `Solution description for case study ${i + 1}`,
		results: `Results achieved for case study ${i + 1}`,
		technologies: ['SvelteKit', 'Node.js', 'TypeScript'],
		duration: `${2 + i} months`,
		image: `/images/case-studies/case-study-${i + 1}.jpg`,
		featured: i < 2, // First 2 case studies are featured
		publishedAt: new Date(Date.now() - (i * 14 * 24 * 60 * 60 * 1000)), // 2-week intervals
		status: 'published'
	}))
}

function generateMockServices(count: number): Service[] {
	return Array.from({ length: count }, (_, i) => ({
		id: `service-${i + 1}`,
		name: `Service ${i + 1}`,
		description: `Description for service ${i + 1}`,
		longDescription: `Long description for service ${i + 1}`,
		category: ['Development', 'Design', 'Consulting'][i % 3],
		price: {
			min: 1000 * (i + 1),
			max: 10000 * (i + 1),
			currency: 'USD',
			unit: 'project'
		},
		duration: `${1 + i} months`,
		features: [`Feature ${i + 1}.1`, `Feature ${i + 1}.2`, `Feature ${i + 1}.3`],
		technologies: ['SvelteKit', 'React', 'Vue.js'],
		image: `/images/services/service-${i + 1}.jpg`,
		featured: i < 3, // First 3 services are featured
		order: i + 1,
		createdAt: new Date('2024-01-01'),
		status: 'active'
	}))
}

function generateMockTestimonials(count: number): Testimonial[] {
	return Array.from({ length: count }, (_, i) => ({
		id: `testimonial-${i + 1}`,
		name: `Client ${i + 1}`,
		company: `Company ${i + 1}`,
		position: 'CEO',
		content: `Testimonial content from client ${i + 1}`,
		rating: 5,
		service: ['Web Development', 'UI/UX Design', 'Consulting'][i % 3],
		featured: i < 3, // First 3 testimonials are featured
		avatar: `/images/testimonials/client-${i + 1}.jpg`,
		createdAt: new Date(Date.now() - (i * 30 * 24 * 60 * 60 * 1000)), // Monthly intervals
		status: 'published'
	}))
}

// GET /api/v1/helpers/featured - Get featured content
export async function getFeatured({ url }: RequestEvent): Promise<Response> {
	try {
		// Parse query parameters
		const searchParams = new URL(url).searchParams
		const query: GetFeaturedRequest = {
			type: searchParams.get('type') || 'all',
			limit: parseInt(searchParams.get('limit') || '6')
		}

		// Validate limit
		if (query.limit < 1 || query.limit > 50) {
			return createApiResponse(
				null,
				400,
				'Invalid limit parameter',
				[createError('VALIDATION_ERROR', 'Limit must be between 1 and 50')]
			)
		}

		// Validate type
		const validTypes = ['all', 'projects', 'blog', 'case-studies', 'services', 'testimonials']
		if (!validTypes.includes(query.type)) {
			return createApiResponse(
				null,
				400,
				'Invalid type parameter',
				[createError('VALIDATION_ERROR', `Valid types are: ${validTypes.join(', ')}`)]
			)
		}

		const response: GetFeaturedResponse = {
			items: [],
			metadata: {
				type: query.type,
				limit: query.limit,
				totalItems: 0
			}
		}

		// Generate featured content based on type
		switch (query.type) {
			case 'projects':
				response.items = generateMockProjects(Math.min(query.limit, 6)).filter(p => p.featured)
				break
			case 'blog':
				response.items = generateMockBlogPosts(Math.min(query.limit, 4)).filter(p => p.featured)
				break
			case 'case-studies':
				response.items = generateMockCaseStudies(Math.min(query.limit, 4)).filter(s => s.featured)
				break
			case 'services':
				response.items = generateMockServices(Math.min(query.limit, 6)).filter(s => s.featured)
				break
			case 'testimonials':
				response.items = generateMockTestimonials(Math.min(query.limit, 6)).filter(t => t.featured)
				break
			case 'all':
			default:
				// Mix of all content types
				const featuredProjects = generateMockProjects(3).filter(p => p.featured)
				const featuredBlogPosts = generateMockBlogPosts(2).filter(p => p.featured)
				const featuredCaseStudies = generateMockCaseStudies(2).filter(s => s.featured)
				const featuredServices = generateMockServices(3).filter(s => s.featured)
				const featuredTestimonials = generateMockTestimonials(3).filter(t => t.featured)

				response.items = [
					...featuredProjects,
					...featuredBlogPosts,
					...featuredCaseStudies,
					...featuredServices,
					...featuredTestimonials
				].slice(0, query.limit)
		}

		response.metadata.totalItems = response.items.length

		return createApiResponse(response, 200, 'Featured content retrieved successfully')

	} catch (error) {
		return handleApiError(error)
	}
}

// GET /api/v1/helpers/recent - Get recent content
export async function getRecent({ url }: RequestEvent): Promise<Response> {
	try {
		// Parse query parameters
		const searchParams = new URL(url).searchParams
		const query: GetRecentRequest = {
			type: searchParams.get('type') || 'all',
			days: parseInt(searchParams.get('days') || '30'),
			limit: parseInt(searchParams.get('limit') || '10')
		}

		// Validate parameters
		if (query.days < 1 || query.days > 365) {
			return createApiResponse(
				null,
				400,
				'Invalid days parameter',
				[createError('VALIDATION_ERROR', 'Days must be between 1 and 365')]
			)
		}
		if (query.limit < 1 || query.limit > 100) {
			return createApiResponse(
				null,
				400,
				'Invalid limit parameter',
				[createError('VALIDATION_ERROR', 'Limit must be between 1 and 100')]
			)
		}

		// Validate type
		const validTypes = ['all', 'projects', 'blog', 'case-studies', 'testimonials']
		if (!validTypes.includes(query.type)) {
			return createApiResponse(
				null,
				400,
				'Invalid type parameter',
				[createError('VALIDATION_ERROR', `Valid types are: ${validTypes.join(', ')}`)]
			)
		}

		// Calculate date threshold
		const dateThreshold = new Date(Date.now() - (query.days * 24 * 60 * 60 * 1000))

		const response: GetRecentResponse = {
			items: [],
			metadata: {
				type: query.type,
				days: query.days,
				limit: query.limit,
				dateThreshold,
				totalItems: 0
			}
		}

		// Generate recent content based on type
		switch (query.type) {
			case 'projects':
				response.items = generateMockProjects(query.limit)
					.filter(p => p.completedAt >= dateThreshold)
				break
			case 'blog':
				response.items = generateMockBlogPosts(query.limit)
					.filter(p => p.publishedAt >= dateThreshold)
				break
			case 'case-studies':
				response.items = generateMockCaseStudies(query.limit)
					.filter(s => s.publishedAt >= dateThreshold)
				break
			case 'testimonials':
				response.items = generateMockTestimonials(query.limit)
					.filter(t => t.createdAt >= dateThreshold)
				break
			case 'all':
			default:
				// Mix of all content types
				const recentProjects = generateMockProjects(5).filter(p => p.completedAt >= dateThreshold)
				const recentBlogPosts = generateMockBlogPosts(5).filter(p => p.publishedAt >= dateThreshold)
				const recentCaseStudies = generateMockCaseStudies(3).filter(s => s.publishedAt >= dateThreshold)
				const recentTestimonials = generateMockTestimonials(3).filter(t => t.createdAt >= dateThreshold)

				response.items = [
					...recentProjects,
					...recentBlogPosts,
					...recentCaseStudies,
					...recentTestimonials
				]
					.sort((a, b) => {
						const aDate = 'publishedAt' in a ? a.publishedAt : 'completedAt' in a ? a.completedAt : a.createdAt
						const bDate = 'publishedAt' in b ? b.publishedAt : 'completedAt' in b ? b.completedAt : b.createdAt
						return bDate.getTime() - aDate.getTime()
					})
					.slice(0, query.limit)
		}

		response.metadata.totalItems = response.items.length

		return createApiResponse(response, 200, 'Recent content retrieved successfully')

	} catch (error) {
		return handleApiError(error)
	}
}

// GET /api/v1/helpers/category/{category} - Get content by category
export async function getByCategory({ params, url }: RequestEvent): Promise<Response> {
	try {
		const { category } = params

		// Parse query parameters
		const searchParams = new URL(url).searchParams
		const query: GetByCategoryRequest = {
			type: searchParams.get('type') || 'all',
			category: category.toLowerCase(),
			page: parseInt(searchParams.get('page') || '1'),
			limit: parseInt(searchParams.get('limit') || '10')
		}

		// Validate parameters
		if (query.page < 1 || query.limit > 100) {
			return createApiResponse(
				null,
				400,
				'Invalid pagination parameters',
				[createError('VALIDATION_ERROR', 'Page must be >= 1 and limit must be <= 100')]
			)
		}

		// Validate type
		const validTypes = ['all', 'blog', 'services', 'case-studies']
		if (!validTypes.includes(query.type)) {
			return createApiResponse(
				null,
				400,
				'Invalid type parameter',
				[createError('VALIDATION_ERROR', `Valid types are: ${validTypes.join(', ')}`)]
			)
		}

		const response: GetByCategoryResponse = {
			items: [],
			pagination: {
				total: 0,
				page: query.page,
				limit: query.limit,
				hasNext: false
			},
			metadata: {
				type: query.type,
				category: query.category,
				totalItems: 0
			}
		}

		// Generate content by category and type
		let allItems: any[] = []

		switch (query.type) {
			case 'blog':
				allItems = generateMockBlogPosts(20).filter(item =>
					item.category.toLowerCase().includes(query.category)
				)
				break
			case 'services':
				allItems = generateMockServices(10).filter(item =>
					item.category.toLowerCase().includes(query.category)
				)
				break
			case 'case-studies':
				allItems = generateMockCaseStudies(10).filter(item =>
					item.industry.toLowerCase().includes(query.category)
				)
				break
			case 'all':
			default:
				const blogItems = generateMockBlogPosts(10).filter(item =>
					item.category.toLowerCase().includes(query.category)
				)
				const serviceItems = generateMockServices(5).filter(item =>
					item.category.toLowerCase().includes(query.category)
				)
				const caseStudyItems = generateMockCaseStudies(5).filter(item =>
					item.industry.toLowerCase().includes(query.category)
				)
				allItems = [...blogItems, ...serviceItems, ...caseStudyItems]
		}

		// Apply pagination
		const startIndex = (query.page - 1) * query.limit
		const endIndex = startIndex + query.limit
		const paginatedItems = allItems.slice(startIndex, endIndex)

		response.items = paginatedItems
		response.pagination.total = allItems.length
		response.pagination.hasNext = endIndex < allItems.length
		response.metadata.totalItems = allItems.length

		return createApiResponse(response, 200, `Content for category '${category}' retrieved successfully`)

	} catch (error) {
		return handleApiError(error)
	}
}