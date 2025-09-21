import { describe, it, expect, vi, beforeEach } from 'vitest'
import { GET } from '../../src/api/routes/projects'

// Mock the modules we'll need
vi.mock('../../src/services/storage', () => ({
	getProject: vi.fn(),
	getProjectModules: vi.fn()
}))

import { getProject, getProjectModules } from '../../src/services/storage'

describe('GET /api/v1/projects/{id}', () => {
	const mockProjectId = 'project-123'
	const mockProject = {
		id: mockProjectId,
		name: 'Test Project',
		description: 'A test project',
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
				description: 'A test project',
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

	const mockModules = [
		{
			id: 'blog',
			name: 'Blog Module',
			version: '1.0.0',
			description: 'Blog functionality',
			type: 'blog',
			dependencies: [],
			config: { enabled: true },
			templates: [],
			apiEndpoints: []
		},
		{
			id: 'testimonials',
			name: 'Testimonials Module',
			version: '1.0.0',
			description: 'Testimonials functionality',
			type: 'testimonials',
			dependencies: [],
			config: { enabled: true },
			templates: [],
			apiEndpoints: []
		}
	]

	let mockEvent: any
	let mockContext: any

	beforeEach(() => {
		vi.clearAllMocks()

		// Mock successful project retrieval
		vi.mocked(getProject).mockResolvedValue(mockProject)
		vi.mocked(getProjectModules).mockResolvedValue(mockModules)

		mockEvent = {
			params: {
				id: mockProjectId
			}
		}

		mockContext = {}
	})

	it('should retrieve a project successfully', async () => {
		const response = await GET(mockEvent, mockContext)

		expect(response.status).toBe(200)
		const responseData = await response.json()

		expect(responseData).toEqual({
			data: {
				project: mockProject,
				modules: mockModules
			},
			meta: {
				status: 200,
				message: 'Project retrieved successfully',
				timestamp: expect.any(String)
			}
		})

		expect(getProject).toHaveBeenCalledWith(mockProjectId)
		expect(getProjectModules).toHaveBeenCalledWith(mockProjectId)
	})

	it('should return 404 when project is not found', async () => {
		const notFoundError = new Error('Project not found')
		notFoundError.name = 'NotFoundError'

		vi.mocked(getProject).mockRejectedValue(notFoundError)

		const response = await GET(mockEvent, mockContext)

		expect(response.status).toBe(404)
		const responseData = await response.json()

		expect(responseData).toEqual({
			data: null,
			meta: {
				status: 404,
				message: 'Project not found',
				timestamp: expect.any(String)
			},
			errors: [{
				code: 'NOT_FOUND',
				message: 'Project not found',
				details: { projectId: mockProjectId }
			}]
		})

		expect(getProjectModules).not.toHaveBeenCalled()
	})

	it('should handle invalid project ID format', async () => {
		mockEvent.params.id = 'invalid-id-format'

		const response = await GET(mockEvent, mockContext)

		expect(response.status).toBe(400)
		const responseData = await response.json()

		expect(responseData).toEqual({
			data: null,
			meta: {
				status: 400,
				message: 'Invalid project ID',
				timestamp: expect.any(String)
			},
			errors: [{
				code: 'VALIDATION_ERROR',
				message: 'Invalid project ID format',
				details: { projectId: 'invalid-id-format' }
			}]
		})
	})

	it('should handle modules retrieval errors gracefully', async () => {
		const modulesError = new Error('Failed to retrieve modules')
		vi.mocked(getProjectModules).mockRejectedValue(modulesError)

		const response = await GET(mockEvent, mockContext)

		expect(response.status).toBe(500)
		const responseData = await response.json()

		expect(responseData).toEqual({
			data: {
				project: mockProject,
				modules: []
			},
			meta: {
				status: 500,
				message: 'Failed to retrieve project modules',
				timestamp: expect.any(String)
			},
			errors: [{
				code: 'INTERNAL_ERROR',
				message: 'Failed to retrieve project modules',
				details: {}
			}]
		})
	})

	it('should handle database connection errors', async () => {
		const dbError = new Error('Database connection failed')
		vi.mocked(getProject).mockRejectedValue(dbError)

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
				message: 'Failed to retrieve project',
				details: {}
			}]
		})
	})

	it('should return project with empty modules array when no modules are installed', async () => {
		vi.mocked(getProjectModules).mockResolvedValue([])

		const response = await GET(mockEvent, mockContext)

		expect(response.status).toBe(200)
		const responseData = await response.json()

		expect(responseData.data.modules).toEqual([])
		expect(responseData.data.project).toEqual(mockProject)
	})

	it('should sanitize sensitive project data', async () => {
		const projectWithSensitiveData = {
			...mockProject,
			config: {
				...mockProject.config,
				apiKey: 'secret-api-key',
				databasePassword: 'secret-password'
			}
		}

		vi.mocked(getProject).mockResolvedValue(projectWithSensitiveData)

		const response = await GET(mockEvent, mockContext)
		const responseData = await response.json()

		expect(responseData.data.project.config).not.toHaveProperty('apiKey')
		expect(responseData.data.project.config).not.toHaveProperty('databasePassword')
		expect(responseData.data.project.config).toHaveProperty('siteName')
		expect(responseData.data.project.config).toHaveProperty('siteUrl')
	})
})
