import { describe, it, expect, vi, beforeEach } from 'vitest'
import { GET } from '../../src/api/routes/portfolio'

// Mock the modules we'll need
const mockGetPortfolioProjects = vi.fn()
const mockValidatePortfolioQuery = vi.fn()

vi.doMock('../../src/services/content', () => ({
	getPortfolioProjects: mockGetPortfolioProjects
}))

vi.doMock('../../src/utils/validation', () => ({
	validatePortfolioQuery: mockValidatePortfolioQuery
}))

// Import mocked modules
import * as content from '../../src/services/content'
import * as validation from '../../src/utils/validation'

describe('GET /api/v1/projects/portfolio', () => {
	const mockProjects = [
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
		}
	]

	let mockEvent: any
	let mockContext: any

	beforeEach(() => {
		vi.clearAllMocks()

		// Mock successful validation
		mockValidatePortfolioQuery.mockReturnValue({ isValid: true, errors: [] })

		// Mock successful projects retrieval
		mockGetPortfolioProjects.mockResolvedValue({
			projects: mockProjects,
			total: 1,
			page: 1,
			limit: 10,
			hasNext: false
		})

		mockEvent = {
			url: new URL('http://localhost/api/v1/projects/portfolio?page=1&limit=10&featured=true'),
			request: {}
		}

		mockContext = {}
	})

	it('should retrieve portfolio projects successfully', async () => {
		const response = await GET(mockEvent, mockContext)

		expect(response.status).toBe(200)
		const responseData = await response.json()

		expect(responseData).toEqual({
			data: {
				projects: mockProjects,
				pagination: {
					total: 1,
					page: 1,
					limit: 10,
					hasNext: false
				}
			},
			meta: {
				status: 200,
				message: 'Portfolio projects retrieved successfully',
				timestamp: expect.any(String)
			}
		})

		expect(mockValidatePortfolioQuery).toHaveBeenCalledWith({
			page: 1,
			limit: 10,
			featured: true
		})
		expect(mockGetPortfolioProjects).toHaveBeenCalledWith({
			page: 1,
			limit: 10,
			featured: true
		})
	})

	it('should handle technology filter', async () => {
		mockEvent.url = new URL('http://localhost/api/v1/projects/portfolio?technology=SvelteKit')

		const response = await GET(mockEvent, mockContext)

		expect(response.status).toBe(200)

		expect(mockValidatePortfolioQuery).toHaveBeenCalledWith({
			technology: 'SvelteKit'
		})
		expect(mockGetPortfolioProjects).toHaveBeenCalledWith({
			technology: 'SvelteKit'
		})
	})

	it('should return 400 when validation fails', async () => {
		const validationErrors = ['Invalid limit parameter']
		mockValidatePortfolioQuery.mockReturnValue({
			isValid: false,
			errors: validationErrors
		})

		const response = await GET(mockEvent, mockContext)

		expect(response.status).toBe(400)
		const responseData = await response.json()

		expect(responseData.data).toBeNull()
		expect(responseData.meta.status).toBe(400)
		expect(responseData.errors[0].code).toBe('VALIDATION_ERROR')
	})

	it('should handle empty results', async () => {
		mockGetPortfolioProjects.mockResolvedValue({
			projects: [],
			total: 0,
			page: 1,
			limit: 10,
			hasNext: false
		})

		const response = await GET(mockEvent, mockContext)

		expect(response.status).toBe(200)
		const responseData = await response.json()

		expect(responseData.data.projects).toEqual([])
		expect(responseData.data.pagination.total).toBe(0)
	})

	it('should handle server errors gracefully', async () => {
		const serverError = new Error('Database connection failed')
		mockGetPortfolioProjects.mockRejectedValue(serverError)

		const response = await GET(mockEvent, mockContext)

		expect(response.status).toBe(500)
		const responseData = await response.json()

		expect(responseData.data).toBeNull()
		expect(responseData.meta.status).toBe(500)
		expect(responseData.errors[0].code).toBe('INTERNAL_ERROR')
	})
})