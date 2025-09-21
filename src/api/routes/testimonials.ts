import { json } from '@sveltejs/kit'
import type { RequestEvent } from '@sveltejs/kit'
import { createError, ErrorCodes } from '../../utils/validation'
import type {
	ApiResponse,
	GetTestimonialsRequest,
	GetTestimonialsResponse
} from '../../types/api'
import type { Testimonial } from '../../types/models'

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

// GET /api/v1/testimonials - Get testimonials
export async function GET({ url }: RequestEvent): Promise<Response> {
	try {
		// Parse query parameters
		const searchParams = new URL(url).searchParams
		const query: GetTestimonialsRequest = {
			page: parseInt(searchParams.get('page') || '1'),
			limit: parseInt(searchParams.get('limit') || '10'),
			featured: searchParams.get('featured') === 'true',
			company: searchParams.get('company') || undefined,
			service: searchParams.get('service') || undefined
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

		// Mock testimonials data for now
		const mockTestimonials: Testimonial[] = [
			{
				id: 'testimonial-1',
				name: 'Sarah Johnson',
				company: 'TechCorp Inc.',
				position: 'CEO',
				content: 'Working with this team was an amazing experience. They delivered beyond our expectations.',
				rating: 5,
				service: 'Web Development',
				featured: true,
				avatar: '/images/testimonials/sarah-johnson.jpg',
				createdAt: new Date('2024-01-01'),
				status: 'published'
			},
			{
				id: 'testimonial-2',
				name: 'Michael Chen',
				company: 'StartupXYZ',
				position: 'CTO',
				content: 'Professional, efficient, and innovative. They helped us transform our digital presence.',
				rating: 5,
				service: 'UI/UX Design',
				featured: false,
				avatar: '/images/testimonials/michael-chen.jpg',
				createdAt: new Date('2024-01-15'),
				status: 'published'
			},
			{
				id: 'testimonial-3',
				name: 'Emily Rodriguez',
				company: 'Growth Partners',
				position: 'Marketing Director',
				content: 'The attention to detail and user experience is outstanding. Highly recommended!',
				rating: 4,
				service: 'Digital Strategy',
				featured: true,
				avatar: '/images/testimonials/emily-rodriguez.jpg',
				createdAt: new Date('2024-02-01'),
				status: 'published'
			}
		]

		// Apply filters
		let filteredTestimonials = mockTestimonials
		if (query.featured !== undefined) {
			filteredTestimonials = filteredTestimonials.filter(testimonial => testimonial.featured === query.featured)
		}
		if (query.company) {
			filteredTestimonials = filteredTestimonials.filter(testimonial =>
				testimonial.company.toLowerCase().includes(query.company!.toLowerCase())
			)
		}
		if (query.service) {
			filteredTestimonials = filteredTestimonials.filter(testimonial =>
				testimonial.service.toLowerCase().includes(query.service!.toLowerCase())
			)
		}

		// Apply pagination
		const startIndex = (query.page - 1) * query.limit
		const endIndex = startIndex + query.limit
		const paginatedTestimonials = filteredTestimonials.slice(startIndex, endIndex)

		const response: GetTestimonialsResponse = {
			testimonials: paginatedTestimonials,
			pagination: {
				total: filteredTestimonials.length,
				page: query.page,
				limit: query.limit,
				hasNext: endIndex < filteredTestimonials.length
			}
		}

		return createApiResponse(response, 200, 'Testimonials retrieved successfully')

	} catch (error) {
		return handleApiError(error)
	}
}