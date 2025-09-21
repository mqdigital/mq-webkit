import { TeamService } from './service.js'
import { TeamRepository } from './repository.js'
import { TeamValidator } from './validator.js'
import type { TeamMember, CreateTeamMemberRequest, UpdateTeamMemberRequest } from '../../types/models.js'
import type { TeamModuleConfig } from './types.js'

export class TeamModule {
	private service: TeamService
	private repository: TeamRepository
	private validator: TeamValidator
	private config: TeamModuleConfig

	constructor(config?: Partial<TeamModuleConfig>) {
		this.config = {
			storagePath: 'content/team',
			imagePath: 'static/images/team',
			maxBioLength: 1000,
			maxRoleLength: 100,
			maxDepartmentLength: 50,
			maxSkillsLength: 200,
			enableDepartments: true,
			enableSkills: true,
			enableSocialMedia: true,
			enableAvailability: true,
			enableOrdering: true,
			...config
		}

		this.repository = new TeamRepository(this.config.storagePath)
		this.validator = new TeamValidator(this.config)
		this.service = new TeamService(this.repository, this.validator, this.config)
	}

	/**
	 * Get all team members with filtering and pagination
	 */
	async getTeamMembers(options?: {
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
	}) {
		return this.service.getTeamMembers(options)
	}

	/**
	 * Get a single team member by ID
	 */
	async getTeamMember(id: string) {
		return this.service.getTeamMember(id)
	}

	/**
	 * Create a new team member
	 */
	async createTeamMember(memberData: CreateTeamMemberRequest) {
		return this.service.createTeamMember(memberData)
	}

	/**
	 * Update an existing team member
	 */
	async updateTeamMember(id: string, updateData: UpdateTeamMemberRequest) {
		return this.service.updateTeamMember(id, updateData)
	}

	/**
	 * Delete a team member
	 */
	async deleteTeamMember(id: string, permanent: boolean = false) {
		return this.service.deleteTeamMember(id, permanent)
	}

	/**
	 * Get team departments
	 */
	async getDepartments() {
		return this.service.getDepartments()
	}

	/**
	 * Get team roles
	 */
	async getRoles() {
		return this.service.getRoles()
	}

	/**
	 * Get team skills
	 */
	async getSkills() {
		return this.service.getSkills()
	}

	/**
	 * Get team statistics
	 */
	async getStats() {
		return this.service.getStats()
	}

	/**
	 * Search team members
	 */
	async search(query: string, options?: {
		limit?: number
		fields?: ('name' | 'bio' | 'role' | 'department' | 'skills' | 'department')[]
		fuzzy?: boolean
		threshold?: number
	}) {
		return this.service.search(query, options)
	}

	/**
	 * Get featured team members
	 */
	async getFeaturedTeamMembers(options?: {
		limit?: number
		department?: string
	}) {
		return this.service.getFeaturedTeamMembers(options)
	}

	/**
	 * Get active team members
	 */
	async getActiveTeamMembers(options?: {
		limit?: number
		department?: string
	}) {
		return this.service.getActiveTeamMembers(options)
	}

	/**
	 * Get team members by department
	 */
	async getTeamMembersByDepartment(department: string, options?: {
		page?: number
		limit?: number
		active?: boolean
	}) {
		return this.service.getTeamMembersByDepartment(department, options)
	}

	/**
	 * Get team members by role
	 */
	async getTeamMembersByRole(role: string, options?: {
		page?: number
		limit?: number
		active?: boolean
	}) {
		return this.service.getTeamMembersByRole(role, options)
	}

	/**
	 * Get team members by skill
	 */
	async getTeamMembersBySkill(skill: string, options?: {
		page?: number
		limit?: number
		active?: boolean
	}) {
		return this.service.getTeamMembersBySkill(skill, options)
	}

	/**
	 * Get team members by availability
	 */
	async getTeamMembersByAvailability(availability: 'available' | 'busy' | 'offline', options?: {
		page?: number
		limit?: number
		department?: string
	}) {
		return this.service.getTeamMembersByAvailability(availability, options)
	}

	/**
	 * Activate a team member
	 */
	async activateTeamMember(id: string) {
		return this.service.activateTeamMember(id)
	}

	/**
	 * Deactivate a team member
	 */
	async deactivateTeamMember(id: string) {
		return this.service.deactivateTeamMember(id)
	}

	/**
	 * Feature a team member
	 */
	async featureTeamMember(id: string) {
		return this.service.featureTeamMember(id)
	}

	/**
	 * Unfeature a team member
	 */
	async unfeatureTeamMember(id: string) {
		return this.service.unfeatureTeamMember(id)
	}

	/**
	 * Update team member availability
	 */
	async updateAvailability(id: string, availability: 'available' | 'busy' | 'offline') {
		return this.service.updateAvailability(id, availability)
	}

	/**
	 * Reorder team members
	 */
	async reorderTeamMembers(memberIds: string[]) {
		return this.service.reorderTeamMembers(memberIds)
	}

	/**
	 * Validate team member data
	 */
	validate(memberData: Partial<TeamMember>) {
		return this.validator.validate(memberData)
	}

	/**
	 * Get module configuration
	 */
	getConfig() {
		return { ...this.config }
	}

	/**
	 * Update module configuration
	 */
	updateConfig(newConfig: Partial<TeamModuleConfig>) {
		this.config = { ...this.config, ...newConfig }
	}

	/**
	 * Get team member analytics
	 */
	async getAnalytics() {
		return this.service.getAnalytics()
	}

	/**
	 * Generate team backup
	 */
	async generateBackup() {
		return this.service.generateBackup()
	}

	/**
	 * Restore team from backup
	 */
	async restoreFromBackup(backup: any) {
		return this.service.restoreFromBackup(backup)
	}

	/**
	 * Import team members from CSV
	 */
	async importFromCSV(csvData: string) {
		return this.service.importFromCSV(csvData)
	}

	/**
	 * Export team members to CSV
	 */
	async exportToCSV() {
		return this.service.exportToCSV()
	}

	/**
	 * Generate team page HTML
	 */
	async generateTeamPageHTML(options?: {
		layout?: 'grid' | 'list' | 'carousel'
		showDepartments?: boolean
		showAvailability?: boolean
		showSocialMedia?: boolean
		maxMembers?: number
	}) {
		return this.service.generateTeamPageHTML(options)
	}

	/**
	 * Get team directory tree
	 */
	async getTeamDirectoryTree() {
		return this.service.getTeamDirectoryTree()
	}

	/**
	 * Get team member by email
	 */
	async getTeamMemberByEmail(email: string) {
		return this.service.getTeamMemberByEmail(email)
	}

	/**
	 * Get team member projects
	 */
	async getTeamMemberProjects(memberId: string) {
		return this.service.getTeamMemberProjects(memberId)
	}

	/**
	 * Add skill to team member
	 */
	async addSkillToTeamMember(memberId: string, skill: string) {
		return this.service.addSkillToTeamMember(memberId, skill)
	}

	/**
	 * Remove skill from team member
	 */
	async removeSkillFromTeamMember(memberId: string, skill: string) {
		return this.service.removeSkillFromTeamMember(memberId, skill)
	}
}