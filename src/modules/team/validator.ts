import { z } from 'zod'
import type { TeamMember, CreateTeamMemberRequest, UpdateTeamMemberRequest } from '../../types/models.js'
import type { TeamModuleConfig } from './types.js'

export class TeamValidator {
	constructor(private config: TeamModuleConfig) {}

	/**
	 * Validate a complete team member
	 */
	validate(memberData: Partial<TeamMember>): { isValid: boolean; errors: string[] } {
		const errors: string[] = []

		// Validate required fields for creation
		if (!memberData.name) {
			errors.push('Name is required')
		} else if (memberData.name.length < 2) {
			errors.push('Name must be at least 2 characters long')
		} else if (memberData.name.length > 100) {
			errors.push('Name must be less than 100 characters long')
		}

		if (!memberData.email) {
			errors.push('Email is required')
		} else {
			try {
				// Basic email validation
				if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(memberData.email)) {
					errors.push('Email must be a valid email address')
				}
			} catch {
				errors.push('Email must be a valid email address')
			}
		}

		if (!memberData.role) {
			errors.push('Role is required')
		} else if (memberData.role.length < 2) {
			errors.push('Role must be at least 2 characters long')
		} else if (memberData.role.length > this.config.maxRoleLength) {
			errors.push(`Role must be less than ${this.config.maxRoleLength} characters long`)
		}

		if (!memberData.bio) {
			errors.push('Bio is required')
		} else if (memberData.bio.length < 10) {
			errors.push('Bio must be at least 10 characters long')
		} else if (memberData.bio.length > this.config.maxBioLength) {
			errors.push(`Bio must be less than ${this.config.maxBioLength} characters long`)
		}

		// Validate phone
		if (memberData.phone) {
			if (!/^[\d\s\-\+\(\)]+$/.test(memberData.phone)) {
				errors.push('Phone number must contain only digits, spaces, hyphens, plus signs, and parentheses')
			}
		}

		// Validate department
		if (memberData.department) {
			if (memberData.department.length < 2) {
				errors.push('Department must be at least 2 characters long')
			} else if (memberData.department.length > this.config.maxDepartmentLength) {
				errors.push(`Department must be less than ${this.config.maxDepartmentLength} characters long`)
			}
		}

		// Validate skills
		if (memberData.skills) {
			if (!Array.isArray(memberData.skills)) {
				errors.push('Skills must be an array')
			} else {
				memberData.skills.forEach((skill, index) => {
					if (typeof skill !== 'string') {
						errors.push(`Skill at index ${index} must be a string`)
					} else if (skill.length < 2) {
						errors.push(`Skill "${skill}" must be at least 2 characters long`)
					} else if (skill.length > this.config.maxSkillsLength) {
						errors.push(`Skill "${skill}" must be less than ${this.config.maxSkillsLength} characters long`)
					} else if (!/^[a-zA-Z0-9\s\-+.]+$/.test(skill)) {
						errors.push(`Skill "${skill}" can only contain letters, numbers, spaces, hyphens, and periods`)
					}
				})
			}
		}

		// Validate social media
		if (memberData.socialMedia) {
			if (!Array.isArray(memberData.socialMedia)) {
				errors.push('Social media must be an array')
			} else {
				memberData.socialMedia.forEach((social, index) => {
					if (!social.platform) {
						errors.push(`Social media platform at index ${index} is required`)
					}
					if (!social.url) {
						errors.push(`Social media URL at index ${index} is required`)
					} else {
						try {
							new URL(social.url)
						} catch {
							errors.push(`Social media URL at index ${index} must be a valid URL`)
						}
					}
				})
			}
		}

		// Validate image URL
		if (memberData.image && memberData.image.length > 0) {
			try {
				new URL(memberData.image)
			} catch {
				if (!memberData.image.startsWith('/')) {
					errors.push('Image must be a valid URL or start with "/" for relative paths')
				}
			}
		}

		// Validate availability
		if (memberData.availability && !['available', 'busy', 'offline'].includes(memberData.availability)) {
			errors.push('Availability must be one of: available, busy, offline')
		}

		// Validate order
		if (memberData.order !== undefined) {
			if (typeof memberData.order !== 'number' || memberData.order < 1) {
				errors.push('Order must be a positive number')
			}
		}

		// Validate tags
		if (memberData.tags) {
			if (!Array.isArray(memberData.tags)) {
				errors.push('Tags must be an array')
			} else {
				memberData.tags.forEach((tag, index) => {
					if (typeof tag !== 'string') {
						errors.push(`Tag at index ${index} must be a string`)
					} else if (tag.length < 2) {
						errors.push(`Tag "${tag}" must be at least 2 characters long`)
					} else if (tag.length > 50) {
						errors.push(`Tag "${tag}" must be less than 50 characters long`)
					} else if (!/^[a-zA-Z0-9\s-]+$/.test(tag)) {
						errors.push(`Tag "${tag}" can only contain letters, numbers, spaces, and hyphens`)
					}
				})
			}
		}

		// Validate dates
		if (memberData.joinedAt && !(memberData.joinedAt instanceof Date)) {
			errors.push('Joined date must be a valid Date object')
		}

		if (memberData.createdAt && !(memberData.createdAt instanceof Date)) {
			errors.push('Created date must be a valid Date object')
		}

		if (memberData.updatedAt && !(memberData.updatedAt instanceof Date)) {
			errors.push('Updated date must be a valid Date object')
		}

		// Validate metadata
		if (memberData.metadata) {
			if (memberData.metadata.location && typeof memberData.metadata.location !== 'string') {
				errors.push('Metadata location must be a string')
			}
			if (memberData.metadata.timezone && typeof memberData.metadata.timezone !== 'string') {
				errors.push('Metadata timezone must be a string')
			}
			if (memberData.metadata.experience && (typeof memberData.metadata.experience !== 'number' || memberData.metadata.experience < 0)) {
				errors.push('Metadata experience must be a non-negative number')
			}
		}

		return {
			isValid: errors.length === 0,
			errors
		}
	}

	/**
	 * Validate create request
	 */
	validateCreate(memberData: CreateTeamMemberRequest): { isValid: boolean; errors: string[] } {
		const schema = z.object({
			name: z.string().min(2).max(100),
			email: z.string().email(),
			phone: z.string().regex(/^[\d\s\-\+\(\)]+$/).optional(),
			role: z.string().min(2).max(this.config.maxRoleLength),
			department: z.string().min(2).max(this.config.maxDepartmentLength).optional(),
			bio: z.string().min(10).max(this.config.maxBioLength),
			skills: z.array(z.string().min(2).max(this.config.maxSkillsLength)).default([]),
			socialMedia: z.array(z.object({
				platform: z.string().min(2),
				url: z.string().url(),
				username: z.string().optional(),
				icon: z.string().optional()
			})).default([]),
			image: z.string().url().or(z.string().startsWith('/')).optional(),
			active: z.boolean().default(true),
			featured: z.boolean().default(false),
			availability: z.enum(['available', 'busy', 'offline']).default('available'),
			order: z.number().positive().optional(),
			tags: z.array(z.string().min(2).max(50)).default([]),
			metadata: z.object({
				location: z.string().optional(),
				timezone: z.string().optional(),
				languages: z.array(z.string()).default([]),
				experience: z.number().nonnegative().optional(),
				education: z.array(z.object({
					school: z.string(),
					degree: z.string(),
					field: z.string(),
					year: z.number().min(1900).max(new Date().getFullYear()).optional()
				})).default([]),
				certifications: z.array(z.object({
					name: z.string(),
					issuer: z.string(),
					date: z.date().optional(),
					expires: z.date().optional()
				})).default([]),
				projects: z.array(z.string()).default([])
			}).optional()
		})

		try {
			schema.parse(memberData)
			return { isValid: true, errors: [] }
		} catch (error) {
			if (error instanceof z.ZodError) {
				const errors = error.errors.map(err => `${err.path.join('.')}: ${err.message}`)
				return { isValid: false, errors }
			}
			return { isValid: false, errors: ['Validation failed'] }
		}
	}

	/**
	 * Validate update request
	 */
	validateUpdate(updateData: UpdateTeamMemberRequest): { isValid: boolean; errors: string[] } {
		const schema = z.object({
			name: z.string().min(2).max(100).optional(),
			email: z.string().email().optional(),
			phone: z.string().regex(/^[\d\s\-\+\(\)]+$/).optional(),
			role: z.string().min(2).max(this.config.maxRoleLength).optional(),
			department: z.string().min(2).max(this.config.maxDepartmentLength).optional(),
			bio: z.string().min(10).max(this.config.maxBioLength).optional(),
			skills: z.array(z.string().min(2).max(this.config.maxSkillsLength)).optional(),
			socialMedia: z.array(z.object({
				platform: z.string().min(2),
				url: z.string().url(),
				username: z.string().optional(),
				icon: z.string().optional()
			})).optional(),
			image: z.string().url().or(z.string().startsWith('/')).optional(),
			active: z.boolean().optional(),
			featured: z.boolean().optional(),
			availability: z.enum(['available', 'busy', 'offline']).optional(),
			order: z.number().positive().optional(),
			tags: z.array(z.string().min(2).max(50)).optional(),
			metadata: z.object({
				location: z.string().optional(),
				timezone: z.string().optional(),
				languages: z.array(z.string()).optional(),
				experience: z.number().nonnegative().optional(),
				education: z.array(z.object({
					school: z.string(),
					degree: z.string(),
					field: z.string(),
					year: z.number().min(1900).max(new Date().getFullYear()).optional()
				})).optional(),
				certifications: z.array(z.object({
					name: z.string(),
					issuer: z.string(),
					date: z.date().optional(),
					expires: z.date().optional()
				})).optional(),
				projects: z.array(z.string()).optional()
			}).optional()
		})

		try {
			schema.parse(updateData)
			return { isValid: true, errors: [] }
		} catch (error) {
			if (error instanceof z.ZodError) {
				const errors = error.errors.map(err => `${err.path.join('.')}: ${err.message}`)
				return { isValid: false, errors }
			}
			return { isValid: false, errors: ['Validation failed'] }
		}
	}

	/**
	 * Validate reorder request
	 */
	validateReorder(memberIds: string[]): { isValid: boolean; errors: string[] } {
		const errors: string[] = []

		if (!Array.isArray(memberIds)) {
			errors.push('Member IDs must be an array')
			return { isValid: false, errors }
		}

		if (memberIds.length === 0) {
			errors.push('Member IDs array cannot be empty')
		}

		memberIds.forEach((id, index) => {
			if (typeof id !== 'string' || id.length < 5) {
				errors.push(`Member ID at index ${index} must be a valid string`)
			}
		})

		return {
			isValid: errors.length === 0,
			errors
		}
	}

	/**
	 * Validate page options
	 */
	validatePageOptions(options: any): { isValid: boolean; errors: string[] } {
		const errors: string[] = []

		if (options.page !== undefined && (typeof options.page !== 'number' || options.page < 1)) {
			errors.push('Page must be a positive number')
		}

		if (options.limit !== undefined && (typeof options.limit !== 'number' || options.limit < 1 || options.limit > 100)) {
			errors.push('Limit must be a number between 1 and 100')
		}

		return {
			isValid: errors.length === 0,
			errors
		}
	}

	/**
	 * Generate excerpt from bio
	 */
	generateExcerpt(bio: string, maxLength: number = 150): string {
		const plainText = bio.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim()

		if (plainText.length <= maxLength) {
			return plainText
		}

		const lastSpace = plainText.lastIndexOf(' ', maxLength)
		if (lastSpace === -1) {
			return plainText.substring(0, maxLength) + '...'
		}

		return plainText.substring(0, lastSpace) + '...'
	}

	/**
	 * Sanitize HTML content
	 */
	sanitizeHTML(content: string): string {
		// Basic HTML sanitization - in a real implementation, you'd use a library like 'sanitize-html'
		return content
			.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
			.replace(/<iframe\b[^<]*(?:(?!<\/iframe>)<[^<]*)*<\/iframe>/gi, '')
			.replace(/javascript:/gi, '')
	}

	/**
	 * Validate image file format
	 */
	validateImageFormat(imageUrl: string): boolean {
		const supportedFormats = ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.svg']
		return supportedFormats.some(format => imageUrl.toLowerCase().endsWith(format))
	}

	/**
	 * Validate meta description length
	 */
	validateMetaDescription(description: string): boolean {
		return description.length >= 50 && description.length <= 160
	}

	/**
	 * Validate keywords
	 */
	validateKeywords(keywords: string[]): boolean {
		return keywords.every(keyword =>
			keyword.length >= 2 &&
			keyword.length <= 50 &&
			/^[a-zA-Z0-9\s-]+$/.test(keyword)
		)
	}

	/**
	 * Check for duplicate team member by email
	 */
	isDuplicateEmail(newEmail: string, existingMembers: TeamMember[]): boolean {
		return existingMembers.some(member => member.email === newEmail)
	}

	/**
	 * Validate social media platform
	 */
	validateSocialMediaPlatform(platform: string): boolean {
		const commonPlatforms = [
			'twitter', 'facebook', 'linkedin', 'instagram', 'github',
			'tiktok', 'youtube', 'website', 'blog', 'portfolio'
		]
		return commonPlatforms.includes(platform.toLowerCase())
	}

	/**
	 * Generate skill suggestions based on role
	 */
	generateSkillSuggestions(role: string): string[] {
		const roleSkills: Record<string, string[]> = {
			'developer': ['JavaScript', 'TypeScript', 'React', 'Node.js', 'Python', 'Git'],
			'designer': ['Figma', 'Adobe Creative Suite', 'UI/UX', 'Wireframing', 'Prototyping'],
			'manager': ['Leadership', 'Project Management', 'Communication', 'Strategy', 'Team Building'],
			'marketer': ['SEO', 'Content Marketing', 'Social Media', 'Analytics', 'Campaign Management'],
			'default': ['Communication', 'Teamwork', 'Problem Solving', 'Time Management']
		}

		const roleLower = role.toLowerCase()
		for (const [key, skills] of Object.entries(roleSkills)) {
			if (roleLower.includes(key)) {
				return skills
			}
		}

		return roleSkills.default
	}
}