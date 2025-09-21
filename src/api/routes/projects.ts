import { json } from '@sveltejs/kit'
import type { RequestEvent } from '@sveltejs/kit'
import { createProject, getProject, getProjectModules, updateProject, deleteProject } from '../../services/storage'
import { validateProject, createError, ErrorCodes } from '../../utils/validation'
import type {
	ApiResponse,
	CreateProjectRequest,
	CreateProjectResponse,
	UpdateProjectRequest,
	DeleteProjectResponse,
	GetProjectResponse
} from '../../types/api'
import type { WebsiteProject, Module } from '../../types/models'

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

// POST /api/v1/projects - Create a new project
export async function POST({ request }: RequestEvent): Promise<Response> {
	try {
		const body = await request.json()
		const projectData: CreateProjectRequest = body

		// Apply defaults
		const completeData = {
			template: 'base',
			config: {
				siteName: projectData.name,
				siteDescription: projectData.description,
				siteUrl: 'https://example.com',
				author: 'Anonymous',
				theme: {
					primaryColor: '#3b82f6',
					secondaryColor: '#10b981',
					fontFamily: 'Inter',
					darkMode: true,
					daisyTheme: 'business'
				},
				seo: {
					title: projectData.name,
					description: projectData.description,
					keywords: [],
					ogImage: '/images/og-image.jpg',
					twitterHandle: ''
				},
				navigation: {
					header: [],
					footer: [],
					mobile: []
				}
			},
			...projectData
		}

		// Validate project data
		const validation = validateProject(completeData)
		if (!validation.isValid) {
			return createApiResponse(
				null,
				400,
				'Validation failed',
				validation.errors
			)
		}

		// Create project
		const project = await createProject(completeData)

		const response: CreateProjectResponse = {
			project,
			status: 'created'
		}

		return createApiResponse(response, 201, 'Project created successfully')

	} catch (error) {
		return handleApiError(error)
	}
}

// GET /api/v1/projects/[id] - Get a specific project
export async function GET({ params }: RequestEvent): Promise<Response> {
	try {
		const { id } = params

		if (!id || typeof id !== 'string') {
			return createApiResponse(
				null,
				400,
				'Invalid project ID',
				[createError('VALIDATION_ERROR', 'Project ID is required and must be a string')]
			)
		}

		// Get project
		const project = await getProject(id)

		// Get project modules
		let modules: Module[] = []
		try {
			modules = await getProjectModules(id)
		} catch (modulesError) {
			console.warn('Failed to retrieve project modules:', modulesError)
			// Continue with empty modules array
		}

		const response: GetProjectResponse = {
			project,
			modules
		}

		// Sanitize sensitive data
		if (response.project.config) {
			const sanitizedConfig = { ...response.project.config }
			// Remove any sensitive fields
			delete (sanitizedConfig as any).apiKey
			delete (sanitizedConfig as any).databasePassword
			delete (sanitizedConfig as any).secretKey
			response.project.config = sanitizedConfig
		}

		return createApiResponse(response, 200, 'Project retrieved successfully')

	} catch (error) {
		return handleApiError(error)
	}
}

// PUT /api/v1/projects/[id] - Update a project
export async function PUT({ request, params }: RequestEvent): Promise<Response> {
	try {
		const { id } = params
		const body = await request.json()
		const updateData: UpdateProjectRequest = body

		if (!id || typeof id !== 'string') {
			return createApiResponse(
				null,
				400,
				'Invalid project ID',
				[createError('VALIDATION_ERROR', 'Project ID is required and must be a string')]
			)
		}

		// Validate update data if provided
		if (updateData.config) {
			const validation = validateProjectConfig(updateData.config)
			if (!validation.isValid) {
				return createApiResponse(
					null,
					400,
					'Configuration validation failed',
					validation.errors
				)
			}
		}

		// Update project
		const updatedProject = await updateProject(id, updateData)

		return createApiResponse(
			{ project: updatedProject },
			200,
			'Project updated successfully'
		)

	} catch (error) {
		return handleApiError(error)
	}
}

// DELETE /api/v1/projects/[id] - Delete a project
export async function DELETE({ params }: RequestEvent): Promise<Response> {
	try {
		const { id } = params

		if (!id || typeof id !== 'string') {
			return createApiResponse(
				null,
				400,
				'Invalid project ID',
				[createError('VALIDATION_ERROR', 'Project ID is required and must be a string')]
			)
		}

		// Delete project
		const result = await deleteProject(id)

		const response: DeleteProjectResponse = {
			success: true,
			message: 'Project deleted successfully',
			removedFiles: result.removedFiles || []
		}

		return createApiResponse(response, 200, 'Project deleted successfully')

	} catch (error) {
		return handleApiError(error)
	}
}