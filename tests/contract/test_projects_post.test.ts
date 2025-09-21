import { describe, it, expect, vi, beforeEach } from 'vitest'
import { POST } from '../../src/api/routes/projects'

// Mock the modules we'll need
const mockCreateProject = vi.fn()
const mockValidateProject = vi.fn()

vi.doMock('../../src/services/storage', () => ({
	createProject: mockCreateProject
}))

vi.doMock('../../src/utils/validation', () => ({
	validateProject: mockValidateProject
}))

// Import mocked modules
import * as storage from '../../src/services/storage'
import * as validation from '../../src/utils/validation'

describe('POST /api/v1/projects', () => {
	const mockRequestData = {
		name: 'Test Project',
		description: 'A test project created via API',
		template: 'base',
		config: {
			siteName: 'Test Project Site',
			siteUrl: 'https://test-project.example.com'
		}
	}

	const mockProject = {
		id: 'project-123',
		name: 'Test Project',
		description: 'A test project created via API',
		version: '1.0.0',
		createdAt: new Date(),
		updatedAt: new Date(),
		modules: [],
		config: {
			siteName: 'Test Project Site',
			siteUrl: 'https://test-project.example.com',
			author: 'Test Author',
			theme: {
				primaryColor: '#3b82f6',
				secondaryColor: '#10b981',
				fontFamily: 'Inter',
				darkMode: true,
				daisyTheme: 'business'
			},
			seo: {
				title: 'Test Project Site',
				description: 'A test project created via API',
				keywords: ['test', 'project'],
				ogImage: '/images/og-image.jpg',
				twitterHandle: '@testproject'
			},
			navigation: {
				header: [],
				footer: [],
				mobile: []
			}
		}
	}

	let mockEvent: any
	let mockContext: any

	beforeEach(() => {
		vi.clearAllMocks()

		// Mock successful validation
		mockValidateProject.mockReturnValue({ isValid: true, errors: [] })

		// Mock successful project creation
		mockCreateProject.mockResolvedValue(mockProject)

		mockEvent = {
			request: {
				json: vi.fn().mockResolvedValue(mockRequestData)
			}
		}

		mockContext = {}
	})

	it('should create a new project successfully', async () => {
		const response = await POST(mockEvent, mockContext)

		expect(response.status).toBe(201)
		const responseData = await response.json()

		expect(responseData).toEqual({
			data: {
				project: mockProject,
				status: 'created'
			},
			meta: {
				status: 201,
				message: 'Project created successfully',
				timestamp: expect.any(String)
			}
		})

		expect(mockValidateProject).toHaveBeenCalledWith(mockRequestData)
		expect(mockCreateProject).toHaveBeenCalledWith(mockRequestData)
	})

	it('should return 400 when validation fails', async () => {
		const validationErrors = ['Name is required', 'Description too short']
		mockValidateProject.mockReturnValue({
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

		expect(mockCreateProject).not.toHaveBeenCalled()
	})

	it('should return 409 when project already exists', async () => {
		const existingProjectError = new Error('Project already exists')
		existingProjectError.name = 'ConflictError'

		mockCreateProject.mockRejectedValue(existingProjectError)

		const response = await POST(mockEvent, mockContext)

		expect(response.status).toBe(409)
		const responseData = await response.json()

		expect(responseData).toEqual({
			data: null,
			meta: {
				status: 409,
				message: 'Project already exists',
				timestamp: expect.any(String)
			},
			errors: [{
				code: 'CONFLICT',
				message: 'Project already exists',
				details: {}
			}]
		})
	})

	it('should handle server errors gracefully', async () => {
		const serverError = new Error('Database connection failed')
		mockCreateProject.mockRejectedValue(serverError)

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
				message: 'Failed to create project',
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

	it('should apply default config values when not provided', async () => {
		const minimalRequestData = {
			name: 'Minimal Project',
			description: 'Minimal description'
		}

		mockEvent.request.json = vi.fn().mockResolvedValue(minimalRequestData)

		const response = await POST(mockEvent, mockContext)

		expect(response.status).toBe(201)
		expect(createProject).toHaveBeenCalledWith(
			expect.objectContaining({
				name: 'Minimal Project',
				description: 'Minimal description',
				template: 'base',
				config: expect.objectContaining({
					siteName: 'Minimal Project'
				})
			})
		)
	})
})