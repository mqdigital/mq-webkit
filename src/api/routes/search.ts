import { json } from '@sveltejs/kit'
import type { RequestEvent } from '@sveltejs/kit'
import { createError, ErrorCodes } from '../../utils/validation'
import type {
	ApiResponse,
	SearchRequest,
	SearchResponse,
	SearchResult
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

// GET /api/v1/search - Search across content types
export async function GET({ url }: RequestEvent): Promise<Response> {
	try {
		// Parse query parameters
		const searchParams = new URL(url).searchParams
		const query: SearchRequest = {
			q: searchParams.get('q') || '',
			type: searchParams.get('type')?.split(',') || [],
			category: searchParams.get('category') || undefined,
			tags: searchParams.get('tags')?.split(',') || [],
			author: searchParams.get('author') || undefined,
			dateFrom: searchParams.get('dateFrom') ? new Date(searchParams.get('dateFrom')!) : undefined,
			dateTo: searchParams.get('dateTo') ? new Date(searchParams.get('dateTo')!) : undefined,
			page: parseInt(searchParams.get('page') || '1'),
			limit: parseInt(searchParams.get('limit') || '10'),
			sortBy: (searchParams.get('sortBy') as SearchRequest['sortBy']) || 'relevance',
			sortOrder: (searchParams.get('sortOrder') as SearchRequest['sortOrder']) || 'desc',
			fuzzy: searchParams.get('fuzzy') !== 'false',
			includeHighlights: searchParams.get('includeHighlights') !== 'false'
		}

		// Validate required parameters
		if (!query.q.trim()) {
			return createApiResponse(
				null,
				400,
				'Search query is required',
				[createError('VALIDATION_ERROR', 'Query parameter "q" is required')]
			)
		}

		// Validate pagination parameters
		if (query.page < 1 || query.limit > 100) {
			return createApiResponse(
				null,
				400,
				'Invalid pagination parameters',
				[createError('VALIDATION_ERROR', 'Page must be >= 1 and limit must be <= 100')]
			)
		}

		// Validate sort parameters
		const validSortBy = ['relevance', 'date', 'title', 'popularity']
		const validSortOrder = ['asc', 'desc']
		if (!validSortBy.includes(query.sortBy)) {
			return createApiResponse(
				null,
				400,
				'Invalid sort parameter',
				[createError('VALIDATION_ERROR', `sortBy must be one of: ${validSortBy.join(', ')}`)]
			)
		}
		if (!validSortOrder.includes(query.sortOrder)) {
			return createApiResponse(
				null,
				400,
				'Invalid sort order',
				[createError('VALIDATION_ERROR', `sortOrder must be one of: ${validSortOrder.join(', ')}`)]
			)
		}

		// Validate date parameters
		if (query.dateFrom && query.dateTo && query.dateFrom > query.dateTo) {
			return createApiResponse(
				null,
				400,
				'Invalid date range',
				[createError('VALIDATION_ERROR', 'dateFrom must be before dateTo')]
			)
		}

		// Mock search results for now
		const mockResults: SearchResult[] = [
			{
				id: 'search-result-1',
				type: 'blog',
				title: 'Getting Started with SvelteKit',
				description: 'Learn how to build modern web applications with SvelteKit, the newest framework from the Svelte team.',
				url: '/blog/getting-started-with-sveltekit',
				content: 'SvelteKit is a framework for building web applications of all sizes, with a beautiful development experience and flexible filesystem-based routing...',
				author: 'Alex Thompson',
				publishedAt: new Date('2024-01-15'),
				category: 'Tutorial',
				tags: ['sveltekit', 'web development', 'javascript', 'tutorial'],
				image: '/images/blog/sveltekit-intro.jpg',
				relevance: 0.95,
				highlights: [
					{
						field: 'title',
						text: 'Getting Started with <mark>SvelteKit</mark>'
					},
					{
						field: 'content',
						text: '<mark>SvelteKit</mark> is a framework for building web applications...'
					}
				],
				metadata: {
					readingTime: 8,
					views: 1250,
					likes: 45
				}
			},
			{
				id: 'search-result-2',
				type: 'service',
				title: 'Web Development Services',
				description: 'Custom web application development using modern frameworks and technologies.',
				url: '/services/web-development',
				content: 'We create high-performance, scalable web applications tailored to your business needs. Our development process includes requirement analysis...',
				author: 'WebKit Team',
				publishedAt: new Date('2024-01-01'),
				category: 'Services',
				tags: ['web development', 'custom applications', 'frameworks'],
				image: '/images/services/web-development.jpg',
				relevance: 0.88,
				highlights: [
					{
						field: 'title',
						text: '<mark>Web</mark> Development Services'
					},
					{
						field: 'content',
						text: 'We create high-performance, scalable <mark>web</mark> applications...'
					}
				],
				metadata: {
					price: { min: 5000, max: 50000, currency: 'USD', unit: 'project' },
					duration: '2-6 months'
				}
			},
			{
				id: 'search-result-3',
				type: 'case-study',
				title: 'E-commerce Platform Redesign',
				description: 'Complete redesign of an e-commerce platform resulting in 300% increase in conversion rate.',
				url: '/case-studies/ecommerce-redesign',
				content: 'TechCorp Inc. approached us to redesign their outdated e-commerce platform. The challenge was to improve user experience while maintaining...',
				author: 'Maria Garcia',
				publishedAt: new Date('2024-01-10'),
				category: 'Case Study',
				tags: ['ecommerce', 'redesign', 'conversion optimization', 'ux design'],
				image: '/images/case-studies/ecommerce-redesign.jpg',
				relevance: 0.82,
				highlights: [
					{
						field: 'title',
						text: '<mark>E-commerce</mark> Platform Redesign'
					},
					{
						field: 'content',
						text: 'TechCorp Inc. approached us to redesign their outdated <mark>e-commerce</mark> platform...'
					}
				],
				metadata: {
					client: 'TechCorp Inc.',
					industry: 'E-commerce',
					duration: '3 months',
					results: '300% increase in conversion rate'
				}
			},
			{
				id: 'search-result-4',
				type: 'project',
				title: 'Company Website Redesign',
				description: 'Complete redesign of company website with modern technologies.',
				url: '/portfolio/website-redesign',
				content: 'A complete overhaul of a corporate website using SvelteKit, Tailwind CSS, and Daisy UI. The project focused on improving performance...',
				author: 'David Kim',
				publishedAt: new Date('2024-01-05'),
				category: 'Project',
				tags: ['website', 'redesign', 'sveltekit', 'tailwind css'],
				image: '/images/projects/website-redesign.jpg',
				relevance: 0.78,
				highlights: [
					{
						field: 'title',
						text: 'Company <mark>Website</mark> Redesign'
					},
					{
						field: 'content',
						text: 'A complete overhaul of a corporate <mark>website</mark> using <mark>SvelteKit</mark>...'
					}
				],
				metadata: {
					technologies: ['SvelteKit', 'Tailwind CSS', 'Daisy UI'],
					githubUrl: 'https://github.com/example/website-redesign',
					liveUrl: 'https://example.com'
				}
			},
			{
				id: 'search-result-5',
				type: 'faq',
				title: 'What web development services do you offer?',
				description: 'Learn about our comprehensive web development services including custom applications, modern frameworks, and more.',
				url: '/faq#web-development-services',
				content: 'We offer a comprehensive range of web development services including custom web applications, modern frameworks like SvelteKit and React...',
				author: 'WebKit Team',
				publishedAt: new Date('2024-01-03'),
				category: 'FAQ',
				tags: ['web development', 'services', 'faq'],
				image: null,
				relevance: 0.75,
				highlights: [
					{
						field: 'question',
						text: 'What <mark>web</mark> development services do you offer?'
					},
					{
						field: 'answer',
						text: 'We offer a comprehensive range of <mark>web</mark> development services...'
					}
				],
				metadata: {
					category: 'Services',
					order: 1
				}
			}
		]

		// Apply filters
		let filteredResults = mockResults

		// Filter by type
		if (query.type.length > 0) {
			filteredResults = filteredResults.filter(result => query.type.includes(result.type))
		}

		// Filter by category
		if (query.category) {
			filteredResults = filteredResults.filter(result =>
				result.category.toLowerCase().includes(query.category!.toLowerCase())
			)
		}

		// Filter by tags
		if (query.tags.length > 0) {
			filteredResults = filteredResults.filter(result =>
				query.tags.some(tag => result.tags.some(resultTag =>
					resultTag.toLowerCase().includes(tag.toLowerCase())
				))
			)
		}

		// Filter by author
		if (query.author) {
			filteredResults = filteredResults.filter(result =>
				result.author.toLowerCase().includes(query.author!.toLowerCase())
			)
		}

		// Filter by date range
		if (query.dateFrom) {
			filteredResults = filteredResults.filter(result => result.publishedAt >= query.dateFrom!)
		}
		if (query.dateTo) {
			filteredResults = filteredResults.filter(result => result.publishedAt <= query.dateTo!)
		}

		// Sort results
		filteredResults.sort((a, b) => {
			let comparison = 0
			switch (query.sortBy) {
				case 'date':
					comparison = a.publishedAt.getTime() - b.publishedAt.getTime()
					break
				case 'title':
					comparison = a.title.localeCompare(b.title)
					break
				case 'popularity':
					const aPopularity = (a.metadata as any)?.views || 0
					const bPopularity = (b.metadata as any)?.views || 0
					comparison = aPopularity - bPopularity
					break
				case 'relevance':
				default:
					comparison = b.relevance - a.relevance
			}
			return query.sortOrder === 'asc' ? comparison : -comparison
		})

		// Apply pagination
		const startIndex = (query.page - 1) * query.limit
		const endIndex = startIndex + query.limit
		const paginatedResults = filteredResults.slice(startIndex, endIndex)

		// Remove highlights if not requested
		if (!query.includeHighlights) {
			paginatedResults.forEach(result => {
				result.highlights = []
			})
		}

		const response: SearchResponse = {
			results: paginatedResults,
			query: query.q,
			filters: {
				type: query.type,
				category: query.category,
				tags: query.tags,
				author: query.author,
				dateRange: {
					from: query.dateFrom,
					to: query.dateTo
				}
			},
			pagination: {
				total: filteredResults.length,
				page: query.page,
				limit: query.limit,
				hasNext: endIndex < filteredResults.length
			},
			metadata: {
				searchTime: 0.045, // Mock search time in seconds
				totalResults: filteredResults.length,
				appliedFilters: {
					type: query.type.length > 0,
					category: !!query.category,
					tags: query.tags.length > 0,
					author: !!query.author,
					dateRange: !!(query.dateFrom || query.dateTo)
				}
			}
		}

		return createApiResponse(response, 200, 'Search completed successfully')

	} catch (error) {
		return handleApiError(error)
	}
}