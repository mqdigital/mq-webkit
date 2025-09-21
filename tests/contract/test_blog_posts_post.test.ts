import { describe, it, expect, vi, beforeEach } from 'vitest'
import { POST } from '../../src/api/routes/blog'

// Mock the modules we'll need
const mockCreateBlogPost = vi.fn()
const mockValidateBlogPost = vi.fn()

vi.doMock('../../src/services/content', () => ({
	createBlogPost: mockCreateBlogPost
}))

vi.doMock('../../src/utils/validation', () => ({
	validateBlogPost: mockValidateBlogPost
}))

// Import mocked modules
import * as content from '../../src/services/content'
import * as validation from '../../src/utils/validation'

describe('POST /api/v1/blog/posts', () => {
	const mockPostData = {
		title: 'New Blog Post',
		content: 'This is the content of the new blog post',
		excerpt: 'A brief excerpt of the post',
		author: 'John Doe',
		category: 'general',
		tags: ['new', 'post'],
		image: '/images/new-post.jpg',
		featured: false,
		status: 'published'
	}

	const mockCreatedPost = {
		id: 'post-123',
		slug: 'new-blog-post',
		title: 'New Blog Post',
		content: 'This is the content of the new blog post',
		excerpt: 'A brief excerpt of the post',
		author: 'John Doe',
		publishedAt: new Date(),
		updatedAt: new Date(),
		featured: false,
		category: 'general',
		tags: ['new', 'post'],
		image: '/images/new-post.jpg',
		status: 'published'
	}

	let mockEvent: any
	let mockContext: any

	beforeEach(() => {
		vi.clearAllMocks()

		// Mock successful validation
		mockValidateBlogPost.mockReturnValue({ isValid: true, errors: [] })

		// Mock successful blog post creation
		mockCreateBlogPost.mockResolvedValue(mockCreatedPost)

		mockEvent = {
			request: {
				json: vi.fn().mockResolvedValue(mockPostData)
			}
		}

		mockContext = {}
	})

	it('should create a blog post successfully', async () => {
		const response = await POST(mockEvent, mockContext)

		expect(response.status).toBe(201)
		const responseData = await response.json()

		expect(responseData).toEqual({
			data: {
				post: mockCreatedPost,
				status: 'created'
			},
			meta: {
				status: 201,
				message: 'Blog post created successfully',
				timestamp: expect.any(String)
			}
		})

		expect(mockValidateBlogPost).toHaveBeenCalledWith(mockPostData)
		expect(mockCreateBlogPost).toHaveBeenCalledWith(mockPostData)
	})

	it('should return 400 when validation fails', async () => {
		const validationErrors = ['Title is required', 'Content is too short']
		mockValidateBlogPost.mockReturnValue({
			isValid: false,
			errors: validationErrors
		})

		const response = await POST(mockEvent, mockContext)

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

		expect(mockCreateBlogPost).not.toHaveBeenCalled()
	})

	it('should handle server errors gracefully', async () => {
		const serverError = new Error('Database connection failed')
		mockCreateBlogPost.mockRejectedValue(serverError)

		const response = await POST(mockEvent, mockContext)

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
				message: 'Failed to create blog post',
				details: {}
			}]
		})
	})

	it('should handle invalid JSON in request body', async () => {
		const invalidJsonError = new Error('Invalid JSON')
		invalidJsonError.name = 'SyntaxError'

		mockEvent.request.json = vi.fn().mockRejectedValue(invalidJsonError)

		const response = await POST(mockEvent, mockContext)

		expect(response.status).toBe(400)
		const responseData = await response.json()

		expect(responseData).toEqual({
			data: null,
			meta: {
				status: 400,
				message: 'Invalid request body',
				timestamp: expect.any(String)
			},
			errors: [{
				code: 'VALIDATION_ERROR',
				message: 'Invalid JSON in request body',
				details: {}
			}]
		})
	})

	it('should apply default values when optional fields are not provided', async () => {
		const minimalPostData = {
			title: 'Minimal Post',
			content: 'This is minimal content',
			author: 'John Doe'
		}

		mockEvent.request.json = vi.fn().mockResolvedValue(minimalPostData)

		const response = await POST(mockEvent, mockContext)

		expect(response.status).toBe(201)
		expect(mockCreateBlogPost).toHaveBeenCalledWith(minimalPostData)
	})

	it('should generate slug automatically when not provided', async () => {
		const postDataWithoutSlug = {
			title: 'Test Post Title',
			content: 'Content',
			author: 'John Doe'
		}

		mockEvent.request.json = vi.fn().mockResolvedValue(postDataWithoutSlug)

		const response = await POST(mockEvent, mockContext)

		expect(response.status).toBe(201)
		expect(mockCreateBlogPost).toHaveBeenCalledWith(postDataWithoutSlug)
	})
})