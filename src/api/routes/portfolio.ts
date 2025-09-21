import { json } from '@sveltejs/kit'
import type { RequestEvent } from '@sveltejs/kit'
import { createError, ErrorCodes } from '../../utils/validation'
import type {
	ApiResponse,
	GetPortfolioRequest,
	GetPortfolioResponse
} from '../../types/api'
import type { Project } from '../../types/models'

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

// GET /api/v1/projects/portfolio - Get portfolio projects
export async function GET({ url }: RequestEvent): Promise<Response> {
	try {
		// Parse query parameters
		const searchParams = new URL(url).searchParams
		const query: GetPortfolioRequest = {
			page: parseInt(searchParams.get('page') || '1'),
			limit: parseInt(searchParams.get('limit') || '10'),
			technology: searchParams.get('technology') || undefined,
			category: searchParams.get('category') || undefined,
			featured: searchParams.get('featured') === 'true',
			status: searchParams.get('status') || undefined
		}

		// Validate query parameters
		if (query.page < 1 || query.limit > 100) {
			return createApiResponse(
				null,
				400,
				'Invalid pagination parameters',
				[createError('VALIDATION_ERROR', 'Page must be >= 1 and limit must be <= 100')]
			)
		}

		// Mock portfolio projects data for now
		const mockProjects: Project[] = [
			{
				id: 'project-1',
				slug: 'website-redesign',
				title: 'Company Website Redesign',
				description: 'Complete redesign of company website with modern technologies',
				technologies: ['SvelteKit', 'Tailwind CSS', 'Daisy UI'],
				githubUrl: 'https://github.com/example/website-redesign',
				liveUrl: 'https://example.com',
				image: '/images/website-redesign.jpg',
				featured: true,
				completedAt: new Date('2024-01-01'),
				status: 'completed'
			},
			{
				id: 'project-2',
				slug: 'mobile-app',
				title: 'Mobile Application',
				description: 'Cross-platform mobile application for iOS and Android',
				technologies: ['React Native', 'TypeScript', 'Firebase'],
				githubUrl: 'https://github.com/example/mobile-app',
				liveUrl: 'https://app.example.com',
				image: '/images/mobile-app.jpg',
				featured: false,
				completedAt: new Date('2024-02-01'),
				status: 'completed'
			}
		]

		// Apply filters
		let filteredProjects = mockProjects
		if (query.technology) {
			filteredProjects = filteredProjects.filter(project =>
				project.technologies.includes(query.technology!)
			)
		}
		if (query.category) {
			// For now, we'll filter by title/description containing category
			filteredProjects = filteredProjects.filter(project =>
				project.title.toLowerCase().includes(query.category!.toLowerCase()) ||
				project.description.toLowerCase().includes(query.category!.toLowerCase())
			)
		}
		if (query.featured !== undefined) {
			filteredProjects = filteredProjects.filter(project => project.featured === query.featured)
		}
		if (query.status) {
			filteredProjects = filteredProjects.filter(project => project.status === query.status)
		}

		// Apply pagination
		const startIndex = (query.page - 1) * query.limit
		const endIndex = startIndex + query.limit
		const paginatedProjects = filteredProjects.slice(startIndex, endIndex)

		const response: GetPortfolioResponse = {
			projects: paginatedProjects,
			pagination: {
				total: filteredProjects.length,
				page: query.page,
				limit: query.limit,
				hasNext: endIndex < filteredProjects.length
			}
		}

		return createApiResponse(response, 200, 'Portfolio projects retrieved successfully')

	} catch (error) {
		return handleApiError(error)
	}
}