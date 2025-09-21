import { TeamRepository } from './repository.js'
import { TeamValidator } from './validator.js'
import type { TeamMember, CreateTeamMemberRequest, UpdateTeamMemberRequest } from '../../types/models.js'
import type {
	TeamModuleConfig,
	TeamMemberFilters,
	TeamStats,
	TeamSearchOptions,
	SocialMedia
} from './types.js'

export class TeamService {
	constructor(
		private repository: TeamRepository,
		private validator: TeamValidator,
		private config: TeamModuleConfig
	) {}

	/**
	 * Get all team members with filtering and pagination
	 */
	async getTeamMembers(options: TeamMemberFilters = {}) {
		return this.repository.findAll(options)
	}

	/**
	 * Get a single team member by ID
	 */
	async getTeamMember(id: string): Promise<TeamMember | null> {
		return this.repository.findById(id)
	}

	/**
	 * Get a team member by email
	 */
	async getTeamMemberByEmail(email: string): Promise<TeamMember | null> {
		return this.repository.findByEmail(email)
	}

	/**
	 * Create a new team member
	 */
	async createTeamMember(memberData: CreateTeamMemberRequest): Promise<TeamMember> {
		const validation = this.validator.validateCreate(memberData)
		if (!validation.isValid) {
			throw new Error(`Validation failed: ${validation.errors.join(', ')}`)
		}

		// Check for duplicate email
		const existingMembers = await this.getTeamMembers()
		if (this.validator.isDuplicateEmail(memberData.email, existingMembers.members)) {
			throw new Error(`Team member with email "${memberData.email}" already exists`)
		}

		// Get the highest order number for new member
		const highestOrderMember = existingMembers.members.reduce((max, member) =>
			member.order > max.order ? member : max, { order: 0 } as TeamMember)

		const member: TeamMember = {
			id: this.generateId(),
			name: memberData.name,
			email: memberData.email,
			phone: memberData.phone,
			role: memberData.role,
			department: memberData.department,
			bio: this.validator.sanitizeHTML(memberData.bio),
			skills: memberData.skills || [],
			socialMedia: memberData.socialMedia || [],
			image: memberData.image || '',
			active: memberData.active !== false,
			featured: memberData.featured || false,
			availability: memberData.availability || 'available',
			order: memberData.order || highestOrderMember.order + 1,
			tags: memberData.tags || [],
			joinedAt: new Date(),
			updatedAt: new Date(),
			createdAt: new Date(),
			metadata: memberData.metadata
		}

		return this.repository.create(member)
	}

	/**
	 * Update an existing team member
	 */
	async updateTeamMember(id: string, updateData: UpdateTeamMemberRequest): Promise<TeamMember> {
		const existingMember = await this.getTeamMember(id)
		if (!existingMember) {
			throw new Error('Team member not found')
		}

		const validation = this.validator.validateUpdate(updateData)
		if (!validation.isValid) {
			throw new Error(`Validation failed: ${validation.errors.join(', ')}`)
		}

		// Check for email conflict if email is being updated
		if (updateData.email && updateData.email !== existingMember.email) {
			const existingMembers = await this.getTeamMembers()
			const otherMembers = existingMembers.members.filter(m => m.id !== id)
			if (this.validator.isDuplicateEmail(updateData.email, otherMembers)) {
				throw new Error(`Team member with email "${updateData.email}" already exists`)
			}
		}

		const updatedMember: Partial<TeamMember> = {
			...updateData,
			updatedAt: new Date()
		}

		// Sanitize HTML content if it's being updated
		if (updateData.bio) {
			updatedMember.bio = this.validator.sanitizeHTML(updateData.bio)
		}

		return this.repository.update(id, updatedMember)
	}

	/**
	 * Delete a team member
	 */
	async deleteTeamMember(id: string, permanent: boolean = false): Promise<void> {
		if (permanent) {
			return this.repository.delete(id)
		} else {
			// Soft delete by deactivating
			const updateData: Partial<TeamMember> = {
				active: false,
				updatedAt: new Date()
			}
			await this.repository.update(id, updateData)
		}
	}

	/**
	 * Get team departments
	 */
	async getDepartments() {
		return this.repository.getDepartments()
	}

	/**
	 * Get team roles
	 */
	async getRoles() {
		return this.repository.getRoles()
	}

	/**
	 * Get team skills
	 */
	async getSkills() {
		return this.repository.getSkills()
	}

	/**
	 * Get team statistics
	 */
	async getStats(): Promise<TeamStats> {
		return this.repository.getStats()
	}

	/**
	 * Search team members
	 */
	async search(query: string, options: TeamSearchOptions = {}) {
		return this.repository.search(query, options)
	}

	/**
	 * Get featured team members
	 */
	async getFeaturedTeamMembers(options: { limit?: number; department?: string } = {}) {
		return this.getTeamMembers({
			...options,
			featured: true,
			active: true
		})
	}

	/**
	 * Get active team members
	 */
	async getActiveTeamMembers(options: { limit?: number; department?: string } = {}) {
		return this.getTeamMembers({
			...options,
			active: true
		})
	}

	/**
	 * Get team members by department
	 */
	async getTeamMembersByDepartment(department: string, options: Omit<TeamMemberFilters, 'department'> = {}) {
		return this.getTeamMembers({ ...options, department })
	}

	/**
	 * Get team members by role
	 */
	async getTeamMembersByRole(role: string, options: Omit<TeamMemberFilters, 'role'> = {}) {
		return this.getTeamMembers({ ...options, role })
	}

	/**
	 * Get team members by skill
	 */
	async getTeamMembersBySkill(skill: string, options: Omit<TeamMemberFilters, 'skill'> = {}) {
		return this.getTeamMembers({ ...options, skill })
	}

	/**
	 * Get team members by availability
	 */
	async getTeamMembersByAvailability(availability: 'available' | 'busy' | 'offline', options: Omit<TeamMemberFilters, 'availability'> = {}) {
		return this.getTeamMembers({ ...options, availability })
	}

	/**
	 * Activate a team member
	 */
	async activateTeamMember(id: string): Promise<TeamMember> {
		const member = await this.getTeamMember(id)
		if (!member) {
			throw new Error('Team member not found')
		}

		return this.repository.update(id, {
			active: true,
			updatedAt: new Date()
		})
	}

	/**
	 * Deactivate a team member
	 */
	async deactivateTeamMember(id: string): Promise<TeamMember> {
		const member = await this.getTeamMember(id)
		if (!member) {
			throw new Error('Team member not found')
		}

		return this.repository.update(id, {
			active: false,
			updatedAt: new Date()
		})
	}

	/**
	 * Feature a team member
	 */
	async featureTeamMember(id: string): Promise<TeamMember> {
		const member = await this.getTeamMember(id)
		if (!member) {
			throw new Error('Team member not found')
		}

		return this.repository.update(id, {
			featured: true,
			updatedAt: new Date()
		})
	}

	/**
	 * Unfeature a team member
	 */
	async unfeatureTeamMember(id: string): Promise<TeamMember> {
		const member = await this.getTeamMember(id)
		if (!member) {
			throw new Error('Team member not found')
		}

		return this.repository.update(id, {
			featured: false,
			updatedAt: new Date()
		})
	}

	/**
	 * Update team member availability
	 */
	async updateAvailability(id: string, availability: 'available' | 'busy' | 'offline'): Promise<TeamMember> {
		const member = await this.getTeamMember(id)
		if (!member) {
			throw new Error('Team member not found')
		}

		return this.repository.update(id, {
			availability,
			updatedAt: new Date()
		})
	}

	/**
	 * Reorder team members
	 */
	async reorderTeamMembers(memberIds: string[]): Promise<void> {
		const validation = this.validator.validateReorder(memberIds)
		if (!validation.isValid) {
			throw new Error(`Validation failed: ${validation.errors.join(', ')}`)
		}

		return this.repository.reorder(memberIds)
	}

	/**
	 * Get team member analytics (mock implementation)
	 */
	async getAnalytics() {
		// Mock analytics data for now
		return {
			totalMembers: 24,
			activeMembers: 22,
			averageExperience: 5.2,
			topDepartments: [
				{ name: 'Engineering', count: 8, avgExperience: 4.5 },
				{ name: 'Design', count: 6, avgExperience: 6.2 },
				{ name: 'Marketing', count: 5, avgExperience: 4.8 }
			],
			skillDistribution: [
				{ skill: 'JavaScript', count: 12 },
				{ skill: 'React', count: 10 },
				{ skill: 'Node.js', count: 8 },
				{ skill: 'UI/UX Design', count: 6 }
			],
			hiringTrends: [
				{ month: 'Jan', hired: 2, left: 0 },
				{ month: 'Feb', hired: 1, left: 1 },
				{ month: 'Mar', hired: 3, left: 0 }
			]
		}
	}

	/**
	 * Generate team backup
	 */
	async generateBackup() {
		const members = await this.getTeamMembers()
		const stats = await this.getStats()

		return {
			version: '1.0.0',
			createdAt: new Date(),
			members: members.members,
			settings: this.config,
			stats
		}
	}

	/**
	 * Restore team from backup
	 */
	async restoreFromBackup(backup: any) {
		// Validate backup structure
		if (!backup.version || !backup.members || !backup.settings) {
			throw new Error('Invalid backup format')
		}

		// Restore team members
		for (const memberData of backup.members) {
			const existingMember = await this.getTeamMember(memberData.id)
			if (existingMember) {
				await this.updateTeamMember(memberData.id, memberData)
			} else {
				await this.createTeamMember(memberData)
			}
		}

		return {
			message: `Successfully restored ${backup.members.length} team members`,
			stats: await this.getStats()
		}
	}

	/**
	 * Import team members from CSV
	 */
	async importFromCSV(csvData: string) {
		const lines = csvData.split('\n').filter(line => line.trim())
		const headers = lines[0].split(',').map(h => h.trim().replace(/"/g, ''))

		const members = []
		for (let i = 1; i < lines.length; i++) {
			const values = lines[i].split(',').map(v => v.trim().replace(/"/g, ''))
			const memberData: any = {}

			headers.forEach((header, index) => {
				memberData[header] = values[index]
			})

			// Convert data types
			if (memberData.active) memberData.active = memberData.active === 'true'
			if (memberData.featured) memberData.featured = memberData.featured === 'true'
			if (memberData.order) memberData.order = parseInt(memberData.order)

			// Parse skills as array
			if (memberData.skills) {
				memberData.skills = memberData.skills.split(';').map((s: string) => s.trim())
			}

			try {
				const member = await this.createTeamMember(memberData)
				members.push(member)
			} catch (error) {
				console.error(`Failed to import team member at line ${i + 1}:`, error)
			}
		}

		return {
			imported: members.length,
			total: lines.length - 1,
			failed: lines.length - 1 - members.length
		}
	}

	/**
	 * Export team members to CSV
	 */
	async exportToCSV(): Promise<string> {
		const members = await this.getTeamMembers({ limit: 10000 })

		const headers = [
			'name', 'email', 'phone', 'role', 'department', 'bio', 'skills',
			'active', 'featured', 'availability', 'order', 'joinedAt'
		]

		let csv = headers.join(',') + '\n'

		members.members.forEach(member => {
			const row = headers.map(header => {
				let value = member[header as keyof TeamMember]
				if (header === 'skills') {
					value = `"${(value as string[]).join(';')}"`
				} else if (typeof value === 'string') {
					value = `"${value.replace(/"/g, '""')}"`
				} else if (value instanceof Date) {
					value = `"${value.toISOString()}"`
				} else if (value === undefined || value === null) {
					value = '""'
				}
				return value
			})
			csv += row.join(',') + '\n'
		})

		return csv
	}

	/**
	 * Generate team page HTML
	 */
	async generateTeamPageHTML(options: {
		layout?: 'grid' | 'list' | 'carousel'
		showDepartments?: boolean
		showAvailability?: boolean
		showSocialMedia?: boolean
		maxMembers?: number
	} = {}): Promise<string> {
		const members = await this.getActiveTeamMembers({ limit: options.maxMembers || 12 })
		const layout = options.layout || 'grid'
		const showDepartments = options.showDepartments !== false
		const showAvailability = options.showAvailability !== false
		const showSocialMedia = options.showSocialMedia !== false

		let html = `<div class="team-page team-page--${layout}">`

		if (showDepartments) {
			const departments = await this.getDepartments()
			html += `<div class="team-page__departments">`
			departments.forEach(dept => {
				html += `<span class="team-page__department">${dept.name} (${dept.count})</span>`
			})
			html += `</div>`
		}

		html += `<div class="team-page__members">`

		members.members.forEach(member => {
			html += `
				<div class="team-member team-member--${layout}">
					${member.image ? `<img src="${member.image}" alt="${member.name}" class="team-member__image">` : ''}
					<div class="team-member__info">
						<h3 class="team-member__name">${member.name}</h3>
						<p class="team-member__role">${member.role}</p>
						${member.department ? `<p class="team-member__department">${member.department}</p>` : ''}
						${showAvailability ? `
							<div class="team-member__availability team-member__availability--${member.availability}">
								${member.availability}
							</div>
						` : ''}
						${showSocialMedia && member.socialMedia.length > 0 ? `
							<div class="team-member__social">
								${member.socialMedia.map(social => `
									<a href="${social.url}" class="team-member__social-link" target="_blank" rel="noopener">
										${social.icon || social.platform}
									</a>
								`).join('')}
							</div>
						` : ''}
					</div>
				</div>
			`
		})

		html += '</div></div>'

		return html
	}

	/**
	 * Get team directory tree
	 */
	async getTeamDirectoryTree() {
		const departments = await this.getDepartments()
		const tree = {}

		for (const department of departments) {
			const members = await this.getTeamMembersByDepartment(department.name, { active: true })
			tree[department.name] = members.members
		}

		return tree
	}

	/**
	 * Get team member projects (mock implementation)
	 */
	async getTeamMemberProjects(memberId: string) {
		// In a real implementation, this would integrate with the projects module
		return [
			{ id: 'project-1', name: 'Website Redesign', role: 'Lead Developer' },
			{ id: 'project-2', name: 'Mobile App', role: 'UI Designer' }
		]
	}

	/**
	 * Add skill to team member
	 */
	async addSkillToTeamMember(memberId: string, skill: string): Promise<TeamMember> {
		const member = await this.getTeamMember(memberId)
		if (!member) {
			throw new Error('Team member not found')
		}

		if (member.skills.includes(skill)) {
			throw new Error(`Team member already has skill: ${skill}`)
		}

		const updatedSkills = [...member.skills, skill]
		return this.repository.update(memberId, {
			skills: updatedSkills,
			updatedAt: new Date()
		})
	}

	/**
	 * Remove skill from team member
	 */
	async removeSkillFromTeamMember(memberId: string, skill: string): Promise<TeamMember> {
		const member = await this.getTeamMember(memberId)
		if (!member) {
			throw new Error('Team member not found')
		}

		if (!member.skills.includes(skill)) {
			throw new Error(`Team member does not have skill: ${skill}`)
		}

		const updatedSkills = member.skills.filter(s => s !== skill)
		return this.repository.update(memberId, {
			skills: updatedSkills,
			updatedAt: new Date()
		})
	}

	/**
	 * Helper methods
	 */
	private generateId(): string {
		return `member_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
	}

	/**
	 * Generate summary text from bio
	 */
	generateSummary(bio: string, maxLength: number = 150): string {
		return this.validator.generateExcerpt(bio, maxLength)
	}

	/**
	 * Validate team member data for publishing
	 */
	validateForPublishing(memberData: Partial<TeamMember>): { isValid: boolean; errors: string[] } {
		const errors: string[] = []

		// Check required fields for publishing
		if (!memberData.name) errors.push('Name is required for publishing')
		if (!memberData.role) errors.push('Role is required for publishing')
		if (!memberData.bio) errors.push('Bio is required for publishing')
		if (!memberData.image) errors.push('Image is required for publishing')

		return {
			isValid: errors.length === 0,
			errors
		}
	}
}