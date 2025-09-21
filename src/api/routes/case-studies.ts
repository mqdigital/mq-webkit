import { json } from '@sveltejs/kit'
import type { RequestEvent } from '@sveltejs/kit'
import { createCaseStudy } from '../../services/storage'
import { validateCaseStudy, createError, ErrorCodes } from '../../utils/validation'
import type {
	ApiResponse,
	CreateCaseStudyRequest,
	CreateCaseStudyResponse,
	GetCaseStudiesRequest,
	GetCaseStudiesResponse
} from '../../types/api'
import type { CaseStudy } from '../../types/models'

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

// POST /api/v1/case-studies - Create a case study
export async function POST({ request }: RequestEvent): Promise<Response> {
	try {
		const body = await request.json()
		const studyData: CreateCaseStudyRequest = body

		// Validate case study data
		const validation = validateCaseStudy(studyData)
		if (!validation.isValid) {
			return createApiResponse(
				null,
				400,
				'Validation failed',
				validation.errors
			)
		}

		// Create case study
		const study = await createCaseStudy('', studyData) // Empty project ID for now

		const response: CreateCaseStudyResponse = {
			caseStudy: study,
			status: 'created'
		}

		return createApiResponse(response, 201, 'Case study created successfully')

	} catch (error) {
		return handleApiError(error)
	}
}

// GET /api/v1/case-studies - Get case studies
export async function GET({ url }: RequestEvent): Promise<Response> {
	try {
		// Parse query parameters
		const searchParams = new URL(url).searchParams
		const query: GetCaseStudiesRequest = {
			page: parseInt(searchParams.get('page') || '1'),
			limit: parseInt(searchParams.get('limit') || '10'),
			industry: searchParams.get('industry') || undefined,
			client: searchParams.get('client') || undefined,
			technology: searchParams.get('technology') || undefined,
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

		// Mock case studies data for now
		const mockCaseStudies: CaseStudy[] = [
			{
				id: 'case-1',
				slug: 'ecommerce-redesign',
				title: 'E-commerce Platform Redesign',
				client: 'TechCorp Inc.',
				industry: 'E-commerce',
				challenge: 'Outdated platform with poor user experience',
				solution: 'Complete redesign with modern UI/UX',
				results: '300% increase in conversion rate',
				technologies: ['SvelteKit', 'Tailwind CSS', 'Node.js'],
				duration: '3 months',
				image: '/images/ecommerce-redesign.jpg',
				featured: true,
				publishedAt: new Date('2024-01-01'),
				status: 'published'
			}
		]

		// Apply filters
		let filteredStudies = mockCaseStudies
		if (query.industry) {
			filteredStudies = filteredStudies.filter(study => study.industry === query.industry)
		}
		if (query.client) {
			filteredStudies = filteredStudies.filter(study => study.client === query.client)
		}
		if (query.technology) {
			filteredStudies = filteredStudies.filter(study =>
				study.technologies.includes(query.technology!)
			)
		}
		if (query.featured !== undefined) {
			filteredStudies = filteredStudies.filter(study => study.featured === query.featured)
		}

		// Apply pagination
		const startIndex = (query.page - 1) * query.limit
		const endIndex = startIndex + query.limit
		const paginatedStudies = filteredStudies.slice(startIndex, endIndex)

		const response: GetCaseStudiesResponse = {
			caseStudies: paginatedStudies,
			pagination: {
				total: filteredStudies.length,
				page: query.page,
				limit: query.limit,
				hasNext: endIndex < filteredStudies.length
			}
		}

		return createApiResponse(response, 200, 'Case studies retrieved successfully')

	} catch (error) {
		return handleApiError(error)
	}
}

// GET /api/v1/case-studies/{slug} - Get a specific case study
export async function getCaseStudyBySlug({ params }: RequestEvent): Promise<Response> {
	try {
		const { slug } = params

		// Mock finding a case study by slug
		const mockStudy: CaseStudy = {
			id: 'case-1',
			slug: slug,
			title: 'Case Study',
			client: 'Client Name',
			industry: 'Technology',
			challenge: 'The challenge description',
			solution: 'The solution description',
			results: 'The results achieved',
			technologies: ['SvelteKit', 'Tailwind CSS'],
			duration: '2 months',
			image: '/images/case-study.jpg',
			featured: false,
			publishedAt: new Date('2024-01-01'),
			status: 'published'
		}

		return createApiResponse(mockStudy, 200, 'Case study retrieved successfully')

	} catch (error) {
		return handleApiError(error)
	}
}