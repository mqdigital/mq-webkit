import { json } from '@sveltejs/kit'
import type { RequestEvent } from '@sveltejs/kit'
import { installModule, uninstallModule, getProjectModules, getProject } from '../../services/storage'
import { validateModule, createError, ErrorCodes } from '../../utils/validation'
import type {
	ApiResponse,
	InstallModuleRequest,
	InstallModuleResponse,
	UninstallModuleResponse,
	GetModulesResponse
} from '../../types/api'
import type { Module } from '../../types/models'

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

// POST /api/v1/projects/{projectId}/modules - Install a module
export async function POST({ request, params }: RequestEvent): Promise<Response> {
	try {
		const { projectId } = params
		const body = await request.json()
		const moduleData: InstallModuleRequest = body

		// Validate project exists
		await getProject(projectId)

		// Validate module data
		const validation = validateModule(moduleData)
		if (!validation.isValid) {
			return createApiResponse(
				null,
				400,
				'Validation failed',
				validation.errors
			)
		}

		// Install module
		const module = await installModule(projectId, moduleData.moduleId, moduleData.config)

		const response: InstallModuleResponse = {
			module,
			status: 'installed'
		}

		return createApiResponse(response, 201, 'Module installed successfully')

	} catch (error) {
		return handleApiError(error)
	}
}

// DELETE /api/v1/projects/{projectId}/modules/{moduleId} - Uninstall a module
export async function DELETE({ params }: RequestEvent): Promise<Response> {
	try {
		const { projectId, moduleId } = params

		// Validate project exists
		await getProject(projectId)

		// Uninstall module
		const result = await uninstallModule(projectId, moduleId)

		const response: UninstallModuleResponse = {
			success: result.success,
			message: 'Module uninstalled successfully',
			removedFiles: result.removedFiles || []
		}

		return createApiResponse(response, 200, 'Module uninstalled successfully')

	} catch (error) {
		return handleApiError(error)
	}
}

// GET /api/v1/projects/{projectId}/modules - Get project modules
export async function GET({ params }: RequestEvent): Promise<Response> {
	try {
		const { projectId } = params

		// Get project modules
		const modules = await getProjectModules(projectId)

		const response: GetModulesResponse = {
			modules,
			total: modules.length
		}

		return createApiResponse(response, 200, 'Project modules retrieved successfully')

	} catch (error) {
		return handleApiError(error)
	}
}