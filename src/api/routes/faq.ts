import { json } from '@sveltejs/kit'
import type { RequestEvent } from '@sveltejs/kit'
import { createError, ErrorCodes } from '../../utils/validation'
import type {
	ApiResponse,
	GetFAQRequest,
	GetFAQResponse
} from '../../types/api'
import type { FAQItem } from '../../types/models'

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

// GET /api/v1/faq - Get FAQ items
export async function GET({ url }: RequestEvent): Promise<Response> {
	try {
		// Parse query parameters
		const searchParams = new URL(url).searchParams
		const query: GetFAQRequest = {
			page: parseInt(searchParams.get('page') || '1'),
			limit: parseInt(searchParams.get('limit') || '10'),
			category: searchParams.get('category') || undefined,
			search: searchParams.get('search') || undefined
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

		// Mock FAQ data for now
		const mockFAQItems: FAQItem[] = [
			{
				id: 'faq-1',
				question: 'What services do you offer?',
				answer: 'We offer a comprehensive range of services including web development, UI/UX design, mobile app development, digital strategy, and consulting. Each service is tailored to meet your specific business needs.',
				category: 'General',
				tags: ['services', 'overview', 'company'],
				featured: true,
				order: 1,
				createdAt: new Date('2024-01-01'),
				updatedAt: new Date('2024-01-15'),
				status: 'published'
			},
			{
				id: 'faq-2',
				question: 'How long does a typical project take?',
				answer: 'Project timelines vary depending on scope and complexity. A simple website might take 2-4 weeks, while a complex web application could take 3-6 months. We provide detailed timelines during the planning phase.',
				category: 'Process',
				tags: ['timeline', 'duration', 'planning'],
				featured: true,
				order: 2,
				createdAt: new Date('2024-01-02'),
				updatedAt: new Date('2024-01-10'),
				status: 'published'
			},
			{
				id: 'faq-3',
				question: 'What is your pricing structure?',
				answer: 'Our pricing is project-based and depends on the scope, complexity, and timeline of your project. We offer flexible pricing models including fixed-price, time and materials, and retainer-based arrangements.',
				category: 'Pricing',
				tags: ['pricing', 'cost', 'budget'],
				featured: true,
				order: 3,
				createdAt: new Date('2024-01-03'),
				updatedAt: new Date('2024-01-05'),
				status: 'published'
			},
			{
				id: 'faq-4',
				question: 'Do you provide ongoing support and maintenance?',
				answer: 'Yes, we offer comprehensive support and maintenance packages to ensure your application continues to perform optimally after launch. This includes bug fixes, security updates, performance optimization, and feature enhancements.',
				category: 'Support',
				tags: ['support', 'maintenance', 'aftercare'],
				featured: false,
				order: 4,
				createdAt: new Date('2024-01-04'),
				updatedAt: new Date('2024-01-04'),
				status: 'published'
			},
			{
				id: 'faq-5',
				question: 'What technologies do you work with?',
				answer: 'We work with a wide range of modern technologies including SvelteKit, React, Vue.js, Node.js, TypeScript, Python, and various cloud platforms. We choose the best technology stack based on your project requirements.',
				category: 'Technical',
				tags: ['technologies', 'stack', 'tools'],
				featured: false,
				order: 5,
				createdAt: new Date('2024-01-05'),
				updatedAt: new Date('2024-01-12'),
				status: 'published'
			},
			{
				id: 'faq-6',
				question: 'How do you ensure project quality?',
				answer: 'We follow industry best practices including code reviews, automated testing, continuous integration, and comprehensive quality assurance processes. Our team is experienced in delivering high-quality, maintainable code.',
				category: 'Quality',
				tags: ['quality', 'testing', 'assurance'],
				featured: false,
				order: 6,
				createdAt: new Date('2024-01-06'),
				updatedAt: new Date('2024-01-08'),
				status: 'published'
			},
			{
				id: 'faq-7',
				question: 'Can you work with existing teams?',
				answer: 'Absolutely! We have extensive experience collaborating with in-house teams, other agencies, and stakeholders. We can integrate seamlessly with your existing processes and communication channels.',
				category: 'Collaboration',
				tags: ['teamwork', 'collaboration', 'integration'],
				featured: false,
				order: 7,
				createdAt: new Date('2024-01-07'),
				updatedAt: new Date('2024-01-07'),
				status: 'published'
			},
			{
				id: 'faq-8',
				question: 'What is your development process?',
				answer: 'Our development process follows agile methodologies with clear phases: discovery and planning, design, development, testing, deployment, and maintenance. We maintain transparent communication throughout the entire process.',
				category: 'Process',
				tags: ['process', 'methodology', 'agile'],
				featured: false,
				order: 8,
				createdAt: new Date('2024-01-08'),
				updatedAt: new Date('2024-01-14'),
				status: 'published'
			}
		]

		// Apply filters
		let filteredFAQItems = mockFAQItems
		if (query.category) {
			filteredFAQItems = filteredFAQItems.filter(item =>
				item.category.toLowerCase().includes(query.category!.toLowerCase())
			)
		}
		if (query.search) {
			const searchLower = query.search.toLowerCase()
			filteredFAQItems = filteredFAQItems.filter(item =>
				item.question.toLowerCase().includes(searchLower) ||
				item.answer.toLowerCase().includes(searchLower) ||
				item.tags.some(tag => tag.toLowerCase().includes(searchLower))
			)
		}

		// Sort by order
		filteredFAQItems.sort((a, b) => a.order - b.order)

		// Apply pagination
		const startIndex = (query.page - 1) * query.limit
		const endIndex = startIndex + query.limit
		const paginatedFAQItems = filteredFAQItems.slice(startIndex, endIndex)

		const response: GetFAQResponse = {
			items: paginatedFAQItems,
			pagination: {
				total: filteredFAQItems.length,
				page: query.page,
				limit: query.limit,
				hasNext: endIndex < filteredFAQItems.length
			}
		}

		return createApiResponse(response, 200, 'FAQ items retrieved successfully')

	} catch (error) {
		return handleApiError(error)
	}
}