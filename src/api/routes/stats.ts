import { json } from '@sveltejs/kit'
import type { RequestEvent } from '@sveltejs/kit'
import { createError, ErrorCodes } from '../../utils/validation'
import type {
	ApiResponse,
	GetContentStatsRequest,
	GetContentStatsResponse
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

// GET /api/v1/stats/content - Get content statistics
export async function GET({ url }: RequestEvent): Promise<Response> {
	try {
		// Parse query parameters
		const searchParams = new URL(url).searchParams
		const query: GetContentStatsRequest = {
			period: (searchParams.get('period') as GetContentStatsRequest['period']) || 'all',
			category: searchParams.get('category') || undefined,
			author: searchParams.get('author') || undefined,
			includeTrends: searchParams.get('includeTrends') === 'true'
		}

		// Validate period
		const validPeriods = ['day', 'week', 'month', 'year', 'all']
		if (!validPeriods.includes(query.period)) {
			return createApiResponse(
				null,
				400,
				'Invalid period parameter',
				[createError('VALIDATION_ERROR', `Valid periods are: ${validPeriods.join(', ')}`)]
			)
		}

		// Calculate date range based on period
		let dateFrom: Date | undefined
		const now = new Date()

		switch (query.period) {
			case 'day':
				dateFrom = new Date(now.getTime() - 24 * 60 * 60 * 1000)
				break
			case 'week':
				dateFrom = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
				break
			case 'month':
				dateFrom = new Date(now.getFullYear(), now.getMonth() - 1, now.getDate())
				break
			case 'year':
				dateFrom = new Date(now.getFullYear() - 1, now.getMonth(), now.getDate())
				break
			case 'all':
			default:
				dateFrom = undefined
		}

		// Mock statistics data
		const mockStats = {
			blog: {
				total: 42,
				published: 38,
				draft: 4,
				featured: 8,
				thisPeriod: 5,
				popularCategories: {
					'Technology': 18,
					'Design': 12,
					'Business': 8,
					'Tutorials': 4
				},
				topAuthors: {
					'Alex Thompson': 15,
					'Maria Garcia': 12,
					'David Kim': 10,
					'Lisa Chen': 5
				}
			},
			projects: {
				total: 28,
				completed: 25,
				inProgress: 3,
				featured: 12,
				thisPeriod: 3,
				technologies: {
					'SvelteKit': 18,
					'React': 12,
					'Node.js': 15,
					'TypeScript': 20,
					'Tailwind CSS': 16
				}
			},
			caseStudies: {
				total: 15,
				published: 14,
				draft: 1,
				featured: 6,
				thisPeriod: 2,
				industries: {
					'Technology': 6,
					'E-commerce': 4,
					'Healthcare': 3,
					'Finance': 2
				}
			},
			services: {
				total: 8,
				active: 6,
				inactive: 2,
				featured: 4,
				thisPeriod: 0,
				categories: {
					'Development': 4,
					'Design': 2,
					'Consulting': 2
				}
			},
			testimonials: {
				total: 24,
				published: 22,
				draft: 2,
				featured: 12,
				thisPeriod: 4,
				averageRating: 4.8,
				services: {
					'Web Development': 10,
					'UI/UX Design': 8,
					'Consulting': 6
				}
			},
			team: {
				total: 12,
				active: 10,
				inactive: 2,
				departments: {
					'Engineering': 6,
					'Design': 3,
					'Management': 2,
					'Marketing': 1
				}
			},
			faq: {
				total: 32,
				published: 30,
				draft: 2,
				thisPeriod: 1,
				categories: {
					'General': 8,
					'Process': 6,
					'Pricing': 5,
					'Technical': 8,
					'Support': 5
				}
			}
		}

		// Apply filters
		let filteredStats = { ...mockStats }

		if (query.category) {
			// Filter statistics by category
			const categoryLower = query.category.toLowerCase()

			// Filter blog categories
			if (filteredStats.blog.popularCategories) {
				const filteredCategories: Record<string, number> = {}
				Object.entries(filteredStats.blog.popularCategories).forEach(([key, value]) => {
					if (key.toLowerCase().includes(categoryLower)) {
						filteredCategories[key] = value
					}
				})
				filteredStats.blog.popularCategories = filteredCategories
				filteredStats.blog.total = Object.values(filteredCategories).reduce((sum, count) => sum + count, 0)
			}

			// Filter project technologies
			if (filteredStats.projects.technologies) {
				const filteredTechnologies: Record<string, number> = {}
				Object.entries(filteredStats.projects.technologies).forEach(([key, value]) => {
					if (key.toLowerCase().includes(categoryLower)) {
						filteredTechnologies[key] = value
					}
				})
				filteredStats.projects.technologies = filteredTechnologies
				filteredStats.projects.total = Object.values(filteredTechnologies).reduce((sum, count) => sum + count, 0)
			}
		}

		if (query.author) {
			// Filter by author (only affects blog stats)
			if (filteredStats.blog.topAuthors) {
				const authorLower = query.author.toLowerCase()
				const filteredAuthors: Record<string, number> = {}
				Object.entries(filteredStats.blog.topAuthors).forEach(([key, value]) => {
					if (key.toLowerCase().includes(authorLower)) {
						filteredAuthors[key] = value
					}
				})
				filteredStats.blog.topAuthors = filteredAuthors
				filteredStats.blog.total = Object.values(filteredAuthors).reduce((sum, count) => sum + count, 0)
			}
		}

		// Calculate trends if requested
		let trends = undefined
		if (query.includeTrends) {
			trends = {
				blog: {
					daily: [3, 5, 2, 8, 4, 6, 7],
					weekly: [12, 18, 15, 22, 19, 25, 28],
					monthly: [45, 52, 48, 58, 62, 68, 75]
				},
				projects: {
					completed: [2, 1, 3, 2, 4, 1, 3],
					started: [1, 2, 1, 3, 2, 2, 4]
				},
				views: {
					total: 12540,
					thisPeriod: 2840,
					change: 12.5,
					daily: [180, 220, 195, 310, 280, 340, 385]
				},
				engagement: {
					comments: 89,
					shares: 156,
					likes: 423,
					thisPeriod: 67
				}
			}
		}

		// Calculate totals
		const totalContent = {
			items: filteredStats.blog.total + filteredStats.projects.total + filteredStats.caseStudies.total,
			published: filteredStats.blog.published + filteredStats.projects.completed + filteredStats.caseStudies.published,
			featured: filteredStats.blog.featured + filteredStats.projects.featured + filteredStats.caseStudies.featured,
			thisPeriod: filteredStats.blog.thisPeriod + filteredStats.projects.thisPeriod + filteredStats.caseStudies.thisPeriod
		}

		const response: GetContentStatsResponse = {
			stats: filteredStats,
			totals: totalContent,
			period: query.period,
			dateRange: {
				from: dateFrom,
				to: now
			},
			filters: {
				category: query.category,
				author: query.author
			},
			trends,
			metadata: {
				generatedAt: now,
				dataFreshness: 'real-time',
				cacheTime: 300 // 5 minutes cache
			}
		}

		return createApiResponse(response, 200, 'Content statistics retrieved successfully')

	} catch (error) {
		return handleApiError(error)
	}
}