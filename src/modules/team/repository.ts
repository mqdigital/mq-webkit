import { existsSync, mkdirSync, readFileSync, writeFileSync, unlinkSync, readdirSync, statSync } from 'node:fs'
import { join, dirname } from 'node:path'
import type { TeamMember, CreateTeamMemberRequest, UpdateTeamMemberRequest } from '../../types/models.js'
import type {
	TeamMemberFilters,
	TeamStats,
	TeamSearchOptions
} from './types.js'

export class TeamRepository {
	private storagePath: string

	constructor(storagePath: string) {
		this.storagePath = storagePath
		this.ensureStorageDirectory()
	}

	/**
	 * Find all team members with filtering and pagination
	 */
	async findAll(options: TeamMemberFilters = {}): Promise<{
		members: TeamMember[]
		total: number
		page: number
		limit: number
		hasNext: boolean
	}> {
		const {
			page = 1,
			limit = 10,
			name,
			department,
			role,
			skill,
			active,
			featured,
			availability,
			sortBy = 'order',
			sortOrder = 'asc',
			dateFrom,
			dateTo
		} = options

		let members = await this.loadAllMembers()

		// Apply filters
		if (name) {
			members = members.filter(member =>
				member.name.toLowerCase().includes(name.toLowerCase())
			)
		}

		if (department) {
			members = members.filter(member =>
				member.department?.toLowerCase() === department.toLowerCase()
			)
		}

		if (role) {
			members = members.filter(member =>
				member.role.toLowerCase().includes(role.toLowerCase())
			)
		}

		if (skill) {
			members = members.filter(member =>
				member.skills.some(s => s.toLowerCase().includes(skill.toLowerCase()))
			)
		}

		if (active !== undefined) {
			members = members.filter(member => member.active === active)
		}

		if (featured !== undefined) {
			members = members.filter(member => member.featured === featured)
		}

		if (availability) {
			members = members.filter(member => member.availability === availability)
		}

		if (dateFrom) {
			members = members.filter(member => member.joinedAt >= dateFrom)
		}

		if (dateTo) {
			members = members.filter(member => member.joinedAt <= dateTo)
		}

		// Sort members
		members.sort((a, b) => {
			let aValue: any, bValue: any

			switch (sortBy) {
				case 'name':
					aValue = a.name.toLowerCase()
					bValue = b.name.toLowerCase()
					break
				case 'department':
					aValue = a.department?.toLowerCase() || ''
					bValue = b.department?.toLowerCase() || ''
					break
				case 'role':
					aValue = a.role.toLowerCase()
					bValue = b.role.toLowerCase()
					break
				case 'createdAt':
					aValue = a.createdAt.getTime()
					bValue = b.createdAt.getTime()
					break
				case 'updatedAt':
					aValue = a.updatedAt.getTime()
					bValue = b.updatedAt.getTime()
					break
				case 'order':
				default:
					aValue = a.order
					bValue = b.order
			}

			if (sortOrder === 'asc') {
				return aValue < bValue ? -1 : aValue > bValue ? 1 : 0
			} else {
				return aValue > bValue ? -1 : aValue < bValue ? 1 : 0
			}
		})

		// Apply pagination
		const total = members.length
		const startIndex = (page - 1) * limit
		const endIndex = startIndex + limit
		const paginatedMembers = members.slice(startIndex, endIndex)

		return {
			members: paginatedMembers,
			total,
			page,
			limit,
			hasNext: endIndex < total
		}
	}

	/**
	 * Find a team member by ID
	 */
	async findById(id: string): Promise<TeamMember | null> {
		const members = await this.loadAllMembers()
		return members.find(member => member.id === id) || null
	}

	/**
	 * Find a team member by email
	 */
	async findByEmail(email: string): Promise<TeamMember | null> {
		const members = await this.loadAllMembers()
		return members.find(member => member.email === email) || null
	}

	/**
	 * Create a new team member
	 */
	async create(member: TeamMember): Promise<TeamMember> {
		const members = await this.loadAllMembers()

		// Check for duplicate email
		if (members.some(m => m.email === member.email)) {
			throw new Error(`Team member with email "${member.email}" already exists`)
		}

		members.push(member)
		await this.saveAllMembers(members)

		return member
	}

	/**
	 * Update an existing team member
	 */
	async update(id: string, updateData: Partial<UpdateTeamMemberRequest>): Promise<TeamMember> {
		const members = await this.loadAllMembers()
		const memberIndex = members.findIndex(member => member.id === id)

		if (memberIndex === -1) {
			throw new Error('Team member not found')
		}

		const existingMember = members[memberIndex]
		const updatedMember = {
			...existingMember,
			...updateData,
			updatedAt: new Date()
		}

		// Check for email conflict if email is being updated
		if (updateData.email && updateData.email !== existingMember.email) {
			const emailConflict = members.find(m => m.id !== id && m.email === updateData.email)
			if (emailConflict) {
				throw new Error(`Team member with email "${updateData.email}" already exists`)
			}
		}

		members[memberIndex] = updatedMember
		await this.saveAllMembers(members)

		return updatedMember
	}

	/**
	 * Delete a team member
	 */
	async delete(id: string): Promise<void> {
		const members = await this.loadAllMembers()
		const filteredMembers = members.filter(member => member.id !== id)

		if (filteredMembers.length === members.length) {
			throw new Error('Team member not found')
		}

		await this.saveAllMembers(filteredMembers)
	}

	/**
	 * Get all departments
	 */
	async getDepartments(): Promise<Array<{ name: string; count: number }>> {
		const members = await this.loadAllMembers()
		const departmentMap = new Map<string, number>()

		members.forEach(member => {
			if (member.department) {
				const count = departmentMap.get(member.department) || 0
				departmentMap.set(member.department, count + 1)
			}
		})

		return Array.from(departmentMap.entries()).map(([name, count]) => ({ name, count }))
	}

	/**
	 * Get all roles
	 */
	async getRoles(): Promise<Array<{ name: string; count: number }>> {
		const members = await this.loadAllMembers()
		const roleMap = new Map<string, number>()

		members.forEach(member => {
			const count = roleMap.get(member.role) || 0
			roleMap.set(member.role, count + 1)
		})

		return Array.from(roleMap.entries()).map(([name, count]) => ({ name, count }))
	}

	/**
	 * Get all skills
	 */
	async getSkills(): Promise<Array<{ name: string; count: number }>> {
		const members = await this.loadAllMembers()
		const skillMap = new Map<string, number>()

		members.forEach(member => {
			member.skills.forEach(skill => {
				const count = skillMap.get(skill) || 0
				skillMap.set(skill, count + 1)
			})
		})

		return Array.from(skillMap.entries()).map(([name, count]) => ({ name, count }))
	}

	/**
	 * Get team statistics
	 */
	async getStats(): Promise<TeamStats> {
		const members = await this.loadAllMembers()
		const now = new Date()
		const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
		const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000)
		const monthAgo = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000)

		const stats: TeamStats = {
			total: members.length,
			active: members.filter(m => m.active).length,
			inactive: members.filter(m => !m.active).length,
			featured: members.filter(m => m.featured).length,
			departments: {},
			roles: {},
			skills: {},
			availability: {
				available: 0,
				busy: 0,
				offline: 0
			},
			thisMonth: 0,
			thisWeek: 0,
			today: 0
		}

		// Calculate departments
		members.forEach(member => {
			if (member.department) {
				stats.departments[member.department] = (stats.departments[member.department] || 0) + 1
			}
		})

		// Calculate roles
		members.forEach(member => {
			stats.roles[member.role] = (stats.roles[member.role] || 0) + 1
		})

		// Calculate skills
		members.forEach(member => {
			member.skills.forEach(skill => {
				stats.skills[skill] = (stats.skills[skill] || 0) + 1
			})
		})

		// Calculate availability
		members.forEach(member => {
			stats.availability[member.availability]++
		})

		// Calculate time-based stats
		members.forEach(member => {
			if (member.joinedAt >= today) {
				stats.today++
			}
			if (member.joinedAt >= weekAgo) {
				stats.thisWeek++
			}
			if (member.joinedAt >= monthAgo) {
				stats.thisMonth++
			}
		})

		return stats
	}

	/**
	 * Search team members
	 */
	async search(query: string, options: TeamSearchOptions = {}): Promise<TeamMember[]> {
		const { fields = ['name', 'bio', 'role', 'department', 'skills'], fuzzy = true, limit = 10 } = options
		const members = await this.loadAllMembers()
		const searchLower = query.toLowerCase()
		const results: TeamMember[] = []

		for (const member of members) {
			let score = 0

			// Name search (highest weight)
			if (fields.includes('name') && member.name.toLowerCase().includes(searchLower)) {
				score += 10
			}

			// Role search (high weight)
			if (fields.includes('role') && member.role.toLowerCase().includes(searchLower)) {
				score += 8
			}

			// Bio search (medium weight)
			if (fields.includes('bio') && member.bio.toLowerCase().includes(searchLower)) {
				score += 6
			}

			// Department search (medium weight)
			if (fields.includes('department') && member.department?.toLowerCase().includes(searchLower)) {
				score += 4
			}

			// Skills search (low weight)
			if (fields.includes('skills')) {
				member.skills.forEach(skill => {
					if (skill.toLowerCase().includes(searchLower)) {
						score += 2
					}
				})
			}

			if (score > 0) {
				results.push({ ...member, relevanceScore: score })
			}
		}

		// Sort by relevance score and limit results
		return results
			.sort((a, b) => (b as any).relevanceScore - (a as any).relevanceScore)
			.slice(0, limit)
	}

	/**
	 * Reorder team members
	 */
	async reorder(memberIds: string[]): Promise<void> {
		const members = await this.loadAllMembers()

		memberIds.forEach((id, index) => {
			const member = members.find(m => m.id === id)
			if (member) {
				member.order = index + 1
				member.updatedAt = new Date()
			}
		})

		await this.saveAllMembers(members)
	}

	/**
	 * Private helper methods
	 */
	private ensureStorageDirectory(): void {
		if (!existsSync(this.storagePath)) {
			mkdirSync(this.storagePath, { recursive: true })
		}
	}

	private async loadAllMembers(): Promise<TeamMember[]> {
		const filePath = join(this.storagePath, 'team-members.json')

		if (!existsSync(filePath)) {
			return []
		}

		try {
			const content = readFileSync(filePath, 'utf-8')
			const data = JSON.parse(content)
			return data.map((member: any) => ({
				...member,
				createdAt: new Date(member.createdAt),
				updatedAt: new Date(member.updatedAt),
				joinedAt: new Date(member.joinedAt),
				metadata: member.metadata ? {
					...member.metadata,
					education: member.metadata.education?.map((edu: any) => ({
						...edu,
						date: edu.date ? new Date(edu.date) : undefined
					})),
					certifications: member.metadata.certifications?.map((cert: any) => ({
						...cert,
						date: cert.date ? new Date(cert.date) : undefined,
						expires: cert.expires ? new Date(cert.expires) : undefined
					}))
				} : undefined
			}))
		} catch (error) {
			console.error('Error loading team members:', error)
			return []
		}
	}

	private async saveAllMembers(members: TeamMember[]): Promise<void> {
		const filePath = join(this.storagePath, 'team-members.json')
		const content = JSON.stringify(members, null, 2)
		writeFileSync(filePath, content, 'utf-8')
	}
}