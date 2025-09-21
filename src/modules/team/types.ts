export interface TeamModuleConfig {
	storagePath: string
	imagePath: string
	maxBioLength: number
	maxRoleLength: number
	maxDepartmentLength: number
	maxSkillsLength: number
	enableDepartments: boolean
	enableSkills: boolean
	enableSocialMedia: boolean
	enableAvailability: boolean
	enableOrdering: boolean
}

export interface TeamMemberFilters {
	page?: number
	limit?: number
	name?: string
	department?: string
	role?: string
	skill?: string
	active?: boolean
	featured?: boolean
	availability?: 'available' | 'busy' | 'offline'
	sortBy?: 'name' | 'createdAt' | 'updatedAt' | 'order' | 'department' | 'role'
	sortOrder?: 'asc' | 'desc'
	dateFrom?: Date
	dateTo?: Date
}

export interface TeamStats {
	total: number
	active: number
	inactive: number
	featured: number
	departments: Record<string, number>
	roles: Record<string, number>
	skills: Record<string, number>
	availability: {
		available: number
		busy: number
		offline: number
	}
	thisMonth: number
	thisWeek: number
	today: number
}

export interface TeamSearchOptions {
	limit?: number
	fields?: ('name' | 'bio' | 'role' | 'department' | 'skills' | 'department')[]
	fuzzy?: boolean
	threshold?: number
}

export interface SocialMedia {
	platform: string
	url: string
	username?: string
	icon?: string
}

export interface TeamMemberBackup {
	version: string
	createdAt: Date
	members: TeamMemberData[]
	settings: TeamModuleConfig
	stats: TeamStats
}

interface TeamMemberData {
	id: string
	name: string
	email: string
	phone?: string
	role: string
	department?: string
	bio: string
	skills: string[]
	socialMedia: SocialMedia[]
	image: string
	active: boolean
	featured: boolean
	availability: 'available' | 'busy' | 'offline'
	order: number
	tags: string[]
	joinedAt: Date
	updatedAt: Date
	createdAt: Date
	metadata?: {
		location?: string
		timezone?: string
		languages?: string[]
		experience?: number
		education?: Array<{
			school: string
			degree: string
			field: string
			year?: number
		}>
		certifications?: Array<{
			name: string
			issuer: string
			date?: Date
			expires?: Date
		}>
		projects?: string[]
	}
	meta: {
		title?: string
		description?: string
		keywords?: string[]
		robots?: string
		ogImage?: string
	}
}