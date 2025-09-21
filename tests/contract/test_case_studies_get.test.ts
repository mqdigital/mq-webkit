import { describe, it, expect, vi, beforeEach } from 'vitest'
import { GET } from '../../src/api/routes/case-studies'

// Mock the modules we'll need
const mockGetCaseStudies = vi.fn()
const mockValidateCaseStudyQuery = vi.fn()

vi.doMock('../../src/services/content', () => ({
	getCaseStudies: mockGetCaseStudies
}))

vi.doMock('../../src/utils/validation', () => ({
	validateCaseStudyQuery: mockValidateCaseStudyQuery
}))

// Import mocked modules
import * as content from '../../src/services/content'
import * as validation from '../../src/utils/validation'

describe('GET /api/v1/case-studies', () => {
	const mockCaseStudies = [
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

	let mockEvent: any
	let mockContext: any

	beforeEach(() => {
		vi.clearAllMocks()

		// Mock successful validation
		mockValidateCaseStudyQuery.mockReturnValue({ isValid: true, errors: [] })

		// Mock successful case studies retrieval
		mockGetCaseStudies.mockResolvedValue({
			caseStudies: mockCaseStudies,
			total: 1,
			page: 1,
			limit: 10,
			hasNext: false
		})

		mockEvent = {
			url: new URL('http://localhost/api/v1/case-studies?page=1&limit=10&industry=E-commerce'),
			request: {}
		}

		mockContext = {}
	})

	it('should retrieve case studies successfully', async () => {
		const response = await GET(mockEvent, mockContext)

		expect(response.status).toBe(200)
		const responseData = await response.json()

		expect(responseData).toEqual({
			data: {
				caseStudies: mockCaseStudies,
				pagination: {
					total: 1,
					page: 1,
					limit: 10,
					hasNext: false
				}
			},
			meta: {
				status: 200,
				message: 'Case studies retrieved successfully',
				timestamp: expect.any(String)
			}
		})

		expect(mockValidateCaseStudyQuery).toHaveBeenCalledWith({
			page: 1,
			limit: 10,
			industry: 'E-commerce'
		})
		expect(mockGetCaseStudies).toHaveBeenCalledWith({
			page: 1,
			limit: 10,
			industry: 'E-commerce'
		})
	})

	it('should return 400 when validation fails', async () => {
		const validationErrors = ['Invalid page number']
		mockValidateCaseStudyQuery.mockReturnValue({
			isValid: false,
			errors: validationErrors
		})

		const response = await GET(mockEvent, mockContext)

		expect(response.status).toBe(400)
		const responseData = await response.json()

		expect(responseData.data).toBeNull()
		expect(responseData.meta.status).toBe(400)
		expect(responseData.errors).toHaveLength(1)
		expect(responseData.errors[0].code).toBe('VALIDATION_ERROR')
	})

	it('should handle empty results', async () => {
		mockGetCaseStudies.mockResolvedValue({
			caseStudies: [],
			total: 0,
			page: 1,
			limit: 10,
			hasNext: false
		})

		const response = await GET(mockEvent, mockContext)

		expect(response.status).toBe(200)
		const responseData = await response.json()

		expect(responseData.data.caseStudies).toEqual([])
		expect(responseData.data.pagination.total).toBe(0)
	})

	it('should handle server errors gracefully', async () => {
		const serverError = new Error('Database connection failed')
		mockGetCaseStudies.mockRejectedValue(serverError)

		const response = await GET(mockEvent, mockContext)

		expect(response.status).toBe(500)
		const responseData = await response.json()

		expect(responseData.data).toBeNull()
		expect(responseData.meta.status).toBe(500)
		expect(responseData.errors[0].code).toBe('INTERNAL_ERROR')
	})
})