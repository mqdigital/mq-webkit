import { describe, it, expect, vi, beforeEach } from 'vitest'
import { GET } from '../../src/api/routes/blog'

// Mock the modules we'll need
const mockGetBlogPosts = vi.fn()
const mockValidateBlogQuery = vi.fn()

vi.doMock('../../src/services/content', () => ({
	getBlogPosts: mockGetBlogPosts
}))

vi.doMock('../../src/utils/validation', () => ({
	validateBlogQuery: mockValidateBlogQuery
}))

// Import mocked modules
import * as content from '../../src/services/content'
import * as validation from '../../src/utils/validation'

describe('GET /api/v1/blog/posts', () => {
	const mockPosts = [
		{
			id: 'post-1',
			slug: 'first-post',
			title: 'First Post',
			content: 'This is the first post',
			excerpt: 'A brief excerpt',
			author: 'John Doe',
			publishedAt: new Date('2024-01-01'),
			updatedAt: new Date('2024-01-01'),
			featured: true,
			category: 'general',
			tags: ['first', 'post'],
			image: '/images/first-post.jpg',
			status: 'published'
		},
		{
			id: 'post-2',
			slug: 'second-post',
			title: 'Second Post',
			content: 'This is the second post',
			excerpt: 'Another excerpt',
			author: 'Jane Doe',
			publishedAt: new Date('2024-01-02'),
			updatedAt: new Date('2024-01-02'),
			featured: false,
			category: 'news',
			tags: ['second', 'post'],
			image: '/images/second-post.jpg',
			status: 'published'
		}
	]

	let mockEvent: any
	let mockContext: any

	beforeEach(() => {
		vi.clearAllMocks()

		// Mock successful validation
		mockValidateBlogQuery.mockReturnValue({ isValid: true, errors: [] })

		// Mock successful blog posts retrieval
		mockGetBlogPosts.mockResolvedValue({
			posts: mockPosts,
			total: 2,
			page: 1,
			limit: 10,
			hasNext: false
		})

		mockEvent = {
			url: new URL('http://localhost/api/v1/blog/posts?page=1&limit=10&category=general'),
			request: {}
		}

		mockContext = {}
	})

	it('should retrieve blog posts successfully', async () => {
		const response = await GET(mockEvent, mockContext)

		expect(response.status).toBe(200)
		const responseData = await response.json()

		expect(responseData).toEqual({
			data: {
				posts: mockPosts,
				pagination: {
					total: 2,
					page: 1,
					limit: 10,
					hasNext: false
				}
			},
			meta: {
				status: 200,
				message: 'Blog posts retrieved successfully',
				timestamp: expect.any(String)
			}
		})

		expect(mockValidateBlogQuery).toHaveBeenCalledWith({
			page: 1,
			limit: 10,
			category: 'general'
		})
		expect(mockGetBlogPosts).toHaveBeenCalledWith({
			page: 1,
			limit: 10,
			category: 'general'
		})
	})

	it('should handle pagination parameters', async () => {
		mockEvent.url = new URL('http://localhost/api/v1/blog/posts?page=2&limit=5')

		const response = await GET(mockEvent, mockContext)

		expect(response.status).toBe(200)

		expect(mockValidateBlogQuery).toHaveBeenCalledWith({
			page: 2,
			limit: 5
		})
		expect(mockGetBlogPosts).toHaveBeenCalledWith({
			page: 2,
			limit: 5
		})
	})

	it('should handle search parameters', async () => {
		mockEvent.url = new URL('http://localhost/api/v1/blog/posts?search=test&tag=featured')

		const response = await GET(mockEvent, mockContext)

		expect(response.status).toBe(200)

		expect(mockValidateBlogQuery).toHaveBeenCalledWith({
			search: 'test',
			tag: 'featured'
		})
		expect(mockGetBlogPosts).toHaveBeenCalledWith({
			search: 'test',
			tag: 'featured'
		})
	})

	it('should return 400 when validation fails', async () => {
		const validationErrors = ['Invalid page number', 'Limit too high']
		mockValidateBlogQuery.mockReturnValue({
			isValid: false,
			errors: validationErrors
		})

		const response = await GET(mockEvent, mockContext)

		expect(response.status).toBe(400)
		const responseData = await response.json()

		expect(responseData).toEqual({
			data: null,
			meta: {
				status: 400,
				message: 'Validation failed',
				timestamp: expect.any(String)
			},
			errors: validationErrors.map(error => ({
				code: 'VALIDATION_ERROR',
				message: error,
				details: {}
			}))
		})

		expect(mockGetBlogPosts).not.toHaveBeenCalled()
	})

	it('should handle empty results', async () => {
		mockGetBlogPosts.mockResolvedValue({
			posts: [],
			total: 0,
			page: 1,
			limit: 10,
			hasNext: false
		})

		const response = await GET(mockEvent, mockContext)

		expect(response.status).toBe(200)
		const responseData = await response.json()

		expect(responseData.data.posts).toEqual([])
		expect(responseData.data.pagination.total).toBe(0)
	})

	it('should handle server errors gracefully', async () => {
		const serverError = new Error('Database connection failed')
		mockGetBlogPosts.mockRejectedValue(serverError)

		const response = await GET(mockEvent, mockContext)

		expect(response.status).toBe(500)
		const responseData = await response.json()

		expect(responseData).toEqual({
			data: null,
			meta: {
				status: 500,
				message: 'Internal server error',
				timestamp: expect.any(String)
			},
			errors: [{
				code: 'INTERNAL_ERROR',
				message: 'Failed to retrieve blog posts',
				details: {}
			}]
		})
	})

	it('should apply default pagination parameters when not provided', async () => {
		mockEvent.url = new URL('http://localhost/api/v1/blog/posts')

		const response = await GET(mockEvent, mockContext)

		expect(response.status).toBe(200)

		expect(mockValidateBlogQuery).toHaveBeenCalledWith({
			page: 1,
			limit: 10
		})
		expect(mockGetBlogPosts).toHaveBeenCalledWith({
			page: 1,
			limit: 10
		})
	})
})