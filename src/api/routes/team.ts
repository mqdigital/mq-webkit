import { json } from '@sveltejs/kit'
import type { RequestEvent } from '@sveltejs/kit'
import { createError, ErrorCodes } from '../../utils/validation'
import type {
	ApiResponse,
	GetTeamRequest,
	GetTeamResponse,
	GetTeamMemberRequest,
	GetTeamMemberResponse
} from '../../types/api'
import type { TeamMember } from '../../types/models'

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

// GET /api/v1/team - Get team members
export async function GET({ url }: RequestEvent): Promise<Response> {
	try {
		// Parse query parameters
		const searchParams = new URL(url).searchParams
		const query: GetTeamRequest = {
			page: parseInt(searchParams.get('page') || '1'),
			limit: parseInt(searchParams.get('limit') || '10'),
			department: searchParams.get('department') || undefined,
			role: searchParams.get('role') || undefined,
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

		// Mock team members data for now
		const mockTeamMembers: TeamMember[] = [
			{
				id: 'team-1',
				name: 'Alex Thompson',
				position: 'Lead Developer',
				department: 'Engineering',
				bio: 'Passionate about creating elegant solutions to complex problems.',
				skills: ['JavaScript', 'TypeScript', 'SvelteKit', 'Node.js', 'React'],
				email: 'alex.thompson@company.com',
				phone: '+1 (555) 123-4567',
				linkedIn: 'https://linkedin.com/in/alexthompson',
				github: 'https://github.com/alexthompson',
				avatar: '/images/team/alex-thompson.jpg',
				featured: true,
				joinedAt: new Date('2022-01-15'),
				status: 'active'
			},
			{
				id: 'team-2',
				name: 'Maria Garcia',
				position: 'UI/UX Designer',
				department: 'Design',
				bio: 'Creating beautiful and intuitive user experiences.',
				skills: ['Figma', 'Adobe Creative Suite', 'Prototyping', 'User Research', 'Design Systems'],
				email: 'maria.garcia@company.com',
				phone: '+1 (555) 234-5678',
				linkedIn: 'https://linkedin.com/in/mariagarcia',
				portfolio: 'https://mariagarcia.design',
				avatar: '/images/team/maria-garcia.jpg',
				featured: true,
				joinedAt: new Date('2022-03-01'),
				status: 'active'
			},
			{
				id: 'team-3',
				name: 'David Kim',
				position: 'Project Manager',
				department: 'Management',
				bio: 'Ensuring projects are delivered on time and within budget.',
				skills: ['Project Management', 'Agile', 'Scrum', 'Team Leadership', 'Client Communication'],
				email: 'david.kim@company.com',
				phone: '+1 (555) 345-6789',
				linkedIn: 'https://linkedin.com/in/davidkim',
				avatar: '/images/team/david-kim.jpg',
				featured: false,
				joinedAt: new Date('2021-11-01'),
				status: 'active'
			},
			{
				id: 'team-4',
				name: 'Lisa Chen',
				position: 'Full Stack Developer',
				department: 'Engineering',
				bio: 'Building scalable web applications with modern technologies.',
				skills: ['Python', 'Django', 'PostgreSQL', 'Docker', 'AWS'],
				email: 'lisa.chen@company.com',
				phone: '+1 (555) 456-7890',
				linkedIn: 'https://linkedin.com/in/lisachen',
				github: 'https://github.com/lisachen',
				avatar: '/images/team/lisa-chen.jpg',
				featured: false,
				joinedAt: new Date('2023-01-15'),
				status: 'active'
			}
		]

		// Apply filters
		let filteredTeamMembers = mockTeamMembers
		if (query.department) {
			filteredTeamMembers = filteredTeamMembers.filter(member =>
				member.department.toLowerCase().includes(query.department!.toLowerCase())
			)
		}
		if (query.role) {
			filteredTeamMembers = filteredTeamMembers.filter(member =>
				member.position.toLowerCase().includes(query.role!.toLowerCase())
			)
		}
		if (query.featured !== undefined) {
			filteredTeamMembers = filteredTeamMembers.filter(member => member.featured === query.featured)
		}

		// Apply pagination
		const startIndex = (query.page - 1) * query.limit
		const endIndex = startIndex + query.limit
		const paginatedTeamMembers = filteredTeamMembers.slice(startIndex, endIndex)

		const response: GetTeamResponse = {
			members: paginatedTeamMembers,
			pagination: {
				total: filteredTeamMembers.length,
				page: query.page,
				limit: query.limit,
				hasNext: endIndex < filteredTeamMembers.length
			}
		}

		return createApiResponse(response, 200, 'Team members retrieved successfully')

	} catch (error) {
		return handleApiError(error)
	}
}

// GET /api/v1/team/{id} - Get a specific team member
export async function getTeamMemberById({ params }: RequestEvent): Promise<Response> {
	try {
		const { id } = params

		// Mock finding a team member by ID
		const mockTeamMember: TeamMember = {
			id: id,
			name: 'Team Member',
			position: 'Position',
			department: 'Department',
			bio: 'Biography of the team member',
			skills: ['Skill 1', 'Skill 2', 'Skill 3'],
			email: 'member@company.com',
			phone: '+1 (555) 000-0000',
			linkedIn: 'https://linkedin.com/in/member',
			github: 'https://github.com/member',
			avatar: '/images/team/member.jpg',
			featured: false,
			joinedAt: new Date('2023-01-01'),
			status: 'active'
		}

		// In a real implementation, you would fetch from a database
		// const teamMember = await getTeamMemberById(id)

		return createApiResponse(mockTeamMember, 200, 'Team member retrieved successfully')

	} catch (error) {
		return handleApiError(error)
	}
}