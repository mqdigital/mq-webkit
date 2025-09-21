import { json } from '@sveltejs/kit'
import type { RequestEvent } from '@sveltejs/kit'
import { createBlogPost } from '../../services/storage'
import { validateBlogPost, createError, ErrorCodes } from '../../utils/validation'
import type {
	ApiResponse,
	CreateBlogPostRequest,
	CreateBlogPostResponse,
	GetBlogPostsRequest,
	GetBlogPostsResponse
} from '../../types/api'
import type { BlogPost } from '../../types/models'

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

// POST /api/v1/blog/posts - Create a blog post
export async function POST({ request }: RequestEvent): Promise<Response> {
	try {
		const body = await request.json()
		const postData: CreateBlogPostRequest = body

		// Validate blog post data
		const validation = validateBlogPost(postData)
		if (!validation.isValid) {
			return createApiResponse(
				null,
				400,
				'Validation failed',
				validation.errors
			)
		}

		// Create blog post
		const post = await createBlogPost('', postData) // Empty project ID for now

		const response: CreateBlogPostResponse = {
			post,
			status: 'created'
		}

		return createApiResponse(response, 201, 'Blog post created successfully')

	} catch (error) {
		return handleApiError(error)
	}
}

// GET /api/v1/blog/posts - Get blog posts
export async function GET({ url }: RequestEvent): Promise<Response> {
	try {
		// Parse query parameters
		const searchParams = new URL(url).searchParams
		const query: GetBlogPostsRequest = {
			page: parseInt(searchParams.get('page') || '1'),
			limit: parseInt(searchParams.get('limit') || '10'),
			search: searchParams.get('search') || undefined,
			category: searchParams.get('category') || undefined,
			tag: searchParams.get('tag') || undefined,
			author: searchParams.get('author') || undefined,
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

		// Mock blog posts data for now
		const mockPosts: BlogPost[] = [
			{
				id: 'post-1',
				slug: 'first-post',
				title: 'First Blog Post',
				content: 'This is the content of the first blog post',
				excerpt: 'A brief excerpt of the first post',
				author: 'John Doe',
				publishedAt: new Date('2024-01-01'),
				updatedAt: new Date('2024-01-01'),
				featured: true,
				category: 'general',
				tags: ['first', 'post'],
				image: '/images/first-post.jpg',
				status: 'published'
			}
		]

		// Apply filters
		let filteredPosts = mockPosts
		if (query.category) {
			filteredPosts = filteredPosts.filter(post => post.category === query.category)
		}
		if (query.tag) {
			filteredPosts = filteredPosts.filter(post => post.tags.includes(query.tag!))
		}
		if (query.author) {
			filteredPosts = filteredPosts.filter(post => post.author === query.author)
		}
		if (query.status) {
			filteredPosts = filteredPosts.filter(post => post.status === query.status)
		}
		if (query.search) {
			const searchLower = query.search.toLowerCase()
			filteredPosts = filteredPosts.filter(post =>
				post.title.toLowerCase().includes(searchLower) ||
				post.content.toLowerCase().includes(searchLower) ||
				post.excerpt.toLowerCase().includes(searchLower)
			)
		}

		// Apply pagination
		const startIndex = (query.page - 1) * query.limit
		const endIndex = startIndex + query.limit
		const paginatedPosts = filteredPosts.slice(startIndex, endIndex)

		const response: GetBlogPostsResponse = {
			posts: paginatedPosts,
			pagination: {
				total: filteredPosts.length,
				page: query.page,
				limit: query.limit,
				hasNext: endIndex < filteredPosts.length
			}
		}

		return createApiResponse(response, 200, 'Blog posts retrieved successfully')

	} catch (error) {
		return handleApiError(error)
	}
}

// GET /api/v1/blog/posts/{slug} - Get a specific blog post
export async function getPostBySlug({ params }: RequestEvent): Promise<Response> {
	try {
		const { slug } = params

		// Mock finding a blog post by slug
		const mockPost: BlogPost = {
			id: 'post-1',
			slug: slug,
			title: 'Blog Post',
			content: 'This is the content of the blog post',
			excerpt: 'A brief excerpt of the post',
			author: 'John Doe',
			publishedAt: new Date('2024-01-01'),
			updatedAt: new Date('2024-01-01'),
			featured: false,
			category: 'general',
			tags: ['blog', 'post'],
			image: '/images/blog-post.jpg',
			status: 'published'
		}

		return createApiResponse(mockPost, 200, 'Blog post retrieved successfully')

	} catch (error) {
		return handleApiError(error)
	}
}

// PUT /api/v1/blog/posts/{id} - Update a blog post
export async function updatePost({ request, params }: RequestEvent): Promise<Response> {
	try {
		const { id } = params
		const body = await request.json()

		// Mock updating a blog post
		const updatedPost = {
			id,
			...body,
			updatedAt: new Date()
		}

		return createApiResponse(updatedPost, 200, 'Blog post updated successfully')

	} catch (error) {
		return handleApiError(error)
	}
}

// DELETE /api/v1/blog/posts/{id} - Delete a blog post
export async function deletePost({ params }: RequestEvent): Promise<Response> {
	try {
		const { id } = params

		// Mock deleting a blog post
		return createApiResponse(
			{ success: true, message: 'Blog post deleted successfully' },
			200,
			'Blog post deleted successfully'
		)

	} catch (error) {
		return handleApiError(error)
	}
}