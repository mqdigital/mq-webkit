import { json } from '@sveltejs/kit'
import type { RequestEvent } from '@sveltejs/kit'
import { createError, ErrorCodes } from '../../utils/validation'
import type {
	ApiResponse,
	GetNavigationRequest,
	GetNavigationResponse,
	NavigationItem
} from '../../types/api'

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

// GET /api/v1/navigation/{type} - Get navigation by type
export async function getNavigationByType({ params, url }: RequestEvent): Promise<Response> {
	try {
		const { type } = params

		// Parse query parameters
		const searchParams = new URL(url).searchParams
		const query: GetNavigationRequest = {
			type,
			includeHidden: searchParams.get('includeHidden') === 'true',
			maxDepth: parseInt(searchParams.get('maxDepth') || '3')
		}

		// Validate navigation type
		const validTypes = ['main', 'footer', 'header', 'sidebar', 'mobile', 'breadcrumb']
		if (!validTypes.includes(type)) {
			return createApiResponse(
				null,
				400,
				'Invalid navigation type',
				[createError('VALIDATION_ERROR', `Valid types are: ${validTypes.join(', ')}`)]
			)
		}

		// Validate maxDepth
		if (query.maxDepth < 1 || query.maxDepth > 10) {
			return createApiResponse(
				null,
				400,
				'Invalid maxDepth parameter',
				[createError('VALIDATION_ERROR', 'maxDepth must be between 1 and 10')]
			)
		}

		// Mock navigation data for now
		const mockNavigation: Record<string, NavigationItem[]> = {
			main: [
				{
					id: 'nav-home',
					label: 'Home',
					url: '/',
					order: 1,
					children: [],
					isActive: true,
					isExternal: false,
					openInNewTab: false,
					hidden: false,
					icon: 'home',
					permissions: []
				},
				{
					id: 'nav-services',
					label: 'Services',
					url: '/services',
					order: 2,
					children: [
						{
							id: 'nav-web-dev',
							label: 'Web Development',
							url: '/services/web-development',
							order: 1,
							children: [],
							isActive: false,
							isExternal: false,
							openInNewTab: false,
							hidden: false,
							icon: 'code',
							permissions: []
						},
						{
							id: 'nav-ui-ux',
							label: 'UI/UX Design',
							url: '/services/ui-ux-design',
							order: 2,
							children: [],
							isActive: false,
							isExternal: false,
							openInNewTab: false,
							hidden: false,
							icon: 'palette',
							permissions: []
						},
						{
							id: 'nav-mobile',
							label: 'Mobile Development',
							url: '/services/mobile-development',
							order: 3,
							children: [],
							isActive: false,
							isExternal: false,
							openInNewTab: false,
							hidden: false,
							icon: 'smartphone',
							permissions: []
						}
					],
					isActive: false,
					isExternal: false,
					openInNewTab: false,
					hidden: false,
					icon: 'briefcase',
					permissions: []
				},
				{
					id: 'nav-portfolio',
					label: 'Portfolio',
					url: '/portfolio',
					order: 3,
					children: [],
					isActive: false,
					isExternal: false,
					openInNewTab: false,
					hidden: false,
					icon: 'folder',
					permissions: []
				},
				{
					id: 'nav-case-studies',
					label: 'Case Studies',
					url: '/case-studies',
					order: 4,
					children: [],
					isActive: false,
					isExternal: false,
					openInNewTab: false,
					hidden: false,
					icon: 'file-text',
					permissions: []
				},
				{
					id: 'nav-blog',
					label: 'Blog',
					url: '/blog',
					order: 5,
					children: [],
					isActive: false,
					isExternal: false,
					openInNewTab: false,
					hidden: false,
					icon: 'edit',
					permissions: []
				},
				{
					id: 'nav-about',
					label: 'About',
					url: '/about',
					order: 6,
					children: [
						{
							id: 'nav-team',
							label: 'Our Team',
							url: '/about/team',
							order: 1,
							children: [],
							isActive: false,
							isExternal: false,
							openInNewTab: false,
							hidden: false,
							icon: 'users',
							permissions: []
						},
						{
							id: 'nav-process',
							label: 'Our Process',
							url: '/about/process',
							order: 2,
							children: [],
							isActive: false,
							isExternal: false,
							openInNewTab: false,
							hidden: false,
							icon: 'settings',
							permissions: []
						}
					],
					isActive: false,
					isExternal: false,
					openInNewTab: false,
					hidden: false,
					icon: 'info',
					permissions: []
				},
				{
					id: 'nav-contact',
					label: 'Contact',
					url: '/contact',
					order: 7,
					children: [],
					isActive: false,
					isExternal: false,
					openInNewTab: false,
					hidden: false,
					icon: 'mail',
					permissions: []
				}
			],
			footer: [
				{
					id: 'footer-home',
					label: 'Home',
					url: '/',
					order: 1,
					children: [],
					isActive: false,
					isExternal: false,
					openInNewTab: false,
					hidden: false,
					icon: null,
					permissions: []
				},
				{
					id: 'footer-services',
					label: 'Services',
					url: '/services',
					order: 2,
					children: [],
					isActive: false,
					isExternal: false,
					openInNewTab: false,
					hidden: false,
					icon: null,
					permissions: []
				},
				{
					id: 'footer-portfolio',
					label: 'Portfolio',
					url: '/portfolio',
					order: 3,
					children: [],
					isActive: false,
					isExternal: false,
					openInNewTab: false,
					hidden: false,
					icon: null,
					permissions: []
				},
				{
					id: 'footer-about',
					label: 'About',
					url: '/about',
					order: 4,
					children: [],
					isActive: false,
					isExternal: false,
					openInNewTab: false,
					hidden: false,
					icon: null,
					permissions: []
				},
				{
					id: 'footer-contact',
					label: 'Contact',
					url: '/contact',
					order: 5,
					children: [],
					isActive: false,
					isExternal: false,
					openInNewTab: false,
					hidden: false,
					icon: null,
					permissions: []
				}
			],
			header: [
				{
					id: 'header-logo',
					label: 'Company Logo',
					url: '/',
					order: 1,
					children: [],
					isActive: true,
					isExternal: false,
					openInNewTab: false,
					hidden: false,
					icon: 'logo',
					permissions: []
				},
				{
					id: 'header-cta',
					label: 'Get Started',
					url: '/contact',
					order: 2,
					children: [],
					isActive: false,
					isExternal: false,
					openInNewTab: false,
					hidden: false,
					icon: 'rocket',
					permissions: []
				}
			],
			sidebar: [
				{
					id: 'sidebar-dashboard',
					label: 'Dashboard',
					url: '/dashboard',
					order: 1,
					children: [],
					isActive: false,
					isExternal: false,
					openInNewTab: false,
					hidden: false,
					icon: 'dashboard',
					permissions: ['user']
				},
				{
					id: 'sidebar-profile',
					label: 'Profile',
					url: '/profile',
					order: 2,
					children: [],
					isActive: false,
					isExternal: false,
					openInNewTab: false,
					hidden: false,
					icon: 'user',
					permissions: ['user']
				}
			],
			mobile: [],
			breadcrumb: []
		}

		// Get navigation for the specified type
		let navigationItems = mockNavigation[type] || []

		// Filter hidden items if not requested
		if (!query.includeHidden) {
			const filterHidden = (items: NavigationItem[]): NavigationItem[] => {
				return items
					.filter(item => !item.hidden)
					.map(item => ({
						...item,
						children: filterHidden(item.children)
					}))
			}
			navigationItems = filterHidden(navigationItems)
		}

		// Sort by order
		navigationItems.sort((a, b) => a.order - b.order)

		const response: GetNavigationResponse = {
			type,
			items: navigationItems,
			metadata: {
				totalItems: countItems(navigationItems),
				maxDepth: getMaxDepth(navigationItems),
				includeHidden: query.includeHidden
			}
		}

		return createApiResponse(response, 200, `Navigation '${type}' retrieved successfully`)

	} catch (error) {
		return handleApiError(error)
	}
}

// Helper function to count total items in navigation tree
function countItems(items: NavigationItem[]): number {
	return items.reduce((count, item) => count + 1 + countItems(item.children), 0)
}

// Helper function to get maximum depth of navigation tree
function getMaxDepth(items: NavigationItem[]): number {
	if (items.length === 0) return 0

	return 1 + Math.max(...items.map(item => {
		if (item.children.length === 0) return 0
		return getMaxDepth(item.children)
	}))
}