import { json } from '@sveltejs/kit'
import type { RequestEvent } from '@sveltejs/kit'
import { createError, ErrorCodes } from '../../utils/validation'
import type {
	ApiResponse,
	GetServicesRequest,
	GetServicesResponse
} from '../../types/api'
import type { Service } from '../../types/models'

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

// GET /api/v1/services - Get services
export async function GET({ url }: RequestEvent): Promise<Response> {
	try {
		// Parse query parameters
		const searchParams = new URL(url).searchParams
		const query: GetServicesRequest = {
			page: parseInt(searchParams.get('page') || '1'),
			limit: parseInt(searchParams.get('limit') || '10'),
			category: searchParams.get('category') || undefined,
			featured: searchParams.get('featured') === 'true'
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

		// Mock services data for now
		const mockServices: Service[] = [
			{
				id: 'service-1',
				name: 'Web Development',
				description: 'Custom web application development using modern frameworks and technologies.',
				longDescription: 'We create high-performance, scalable web applications tailored to your business needs. Our development process includes requirement analysis, architecture design, implementation, testing, and deployment.',
				category: 'Development',
				price: {
					min: 5000,
					max: 50000,
					currency: 'USD',
					unit: 'project'
				},
				duration: '2-6 months',
				features: [
					'Responsive design',
					'Modern frameworks',
					'Performance optimization',
					'SEO-friendly',
					'Maintenance and support'
				],
				technologies: ['SvelteKit', 'React', 'Vue.js', 'Node.js', 'TypeScript'],
				image: '/images/services/web-development.jpg',
				featured: true,
				order: 1,
				createdAt: new Date('2024-01-01'),
				status: 'active'
			},
			{
				id: 'service-2',
				name: 'UI/UX Design',
				description: 'User-centered design solutions that enhance user experience and engagement.',
				longDescription: 'Our design process focuses on creating intuitive, beautiful interfaces that provide excellent user experiences. We conduct user research, create wireframes, design prototypes, and perform usability testing.',
				category: 'Design',
				price: {
					min: 2000,
					max: 15000,
					currency: 'USD',
					unit: 'project'
				},
				duration: '2-4 weeks',
				features: [
					'User research',
					'Wireframing',
					'Prototyping',
					'Usability testing',
					'Design systems'
				],
				technologies: ['Figma', 'Adobe Creative Suite', 'Sketch', 'InVision'],
				image: '/images/services/ui-ux-design.jpg',
				featured: true,
				order: 2,
				createdAt: new Date('2024-01-02'),
				status: 'active'
			},
			{
				id: 'service-3',
				name: 'Mobile App Development',
				description: 'Cross-platform mobile applications for iOS and Android.',
				longDescription: 'We develop native and cross-platform mobile applications that provide excellent performance and user experience across all devices.',
				category: 'Development',
				price: {
					min: 8000,
					max: 80000,
					currency: 'USD',
					unit: 'project'
				},
				duration: '3-8 months',
				features: [
					'Cross-platform development',
					'Native performance',
					'Offline capabilities',
					'Push notifications',
					'App store deployment'
				],
				technologies: ['React Native', 'Flutter', 'Swift', 'Kotlin'],
				image: '/images/services/mobile-development.jpg',
				featured: false,
				order: 3,
				createdAt: new Date('2024-01-03'),
				status: 'active'
			},
			{
				id: 'service-4',
				name: 'Digital Strategy',
				description: 'Comprehensive digital transformation strategies for your business.',
				longDescription: 'We help businesses develop and implement digital strategies that drive growth and improve efficiency. Our approach includes market analysis, technology assessment, and roadmap development.',
				category: 'Consulting',
				price: {
					min: 3000,
					max: 25000,
					currency: 'USD',
					unit: 'project'
				},
				duration: '1-3 months',
				features: [
					'Market analysis',
					'Technology assessment',
					'Strategy development',
					'Implementation roadmap',
					'Performance metrics'
				],
				technologies: ['Analytics tools', 'Project management', 'Business intelligence'],
				image: '/images/services/digital-strategy.jpg',
				featured: false,
				order: 4,
				createdAt: new Date('2024-01-04'),
				status: 'active'
			}
		]

		// Apply filters
		let filteredServices = mockServices
		if (query.category) {
			filteredServices = filteredServices.filter(service =>
				service.category.toLowerCase().includes(query.category!.toLowerCase())
			)
		}
		if (query.featured !== undefined) {
			filteredServices = filteredServices.filter(service => service.featured === query.featured)
		}

		// Sort by order
		filteredServices.sort((a, b) => a.order - b.order)

		// Apply pagination
		const startIndex = (query.page - 1) * query.limit
		const endIndex = startIndex + query.limit
		const paginatedServices = filteredServices.slice(startIndex, endIndex)

		const response: GetServicesResponse = {
			services: paginatedServices,
			pagination: {
				total: filteredServices.length,
				page: query.page,
				limit: query.limit,
				hasNext: endIndex < filteredServices.length
			}
		}

		return createApiResponse(response, 200, 'Services retrieved successfully')

	} catch (error) {
		return handleApiError(error)
	}
}