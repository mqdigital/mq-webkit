import type { Project, CreateProjectRequest, UpdateProjectRequest } from '../../../types/models.js'
import type { ProjectModuleConfig } from '../../../modules/projects/types.js'

export interface ProjectTemplateConfig {
	/**
	 * Template version
	 */
	version: string

	/**
	 * Default client name
	 */
	defaultClient: string

	/**
	 * Project template
	 */
	projectTemplate: {
		/**
		 * Default status
		 */
		defaultStatus: 'planning' | 'in-progress' | 'completed' | 'on-hold' | 'cancelled'

		/**
		 * Enable project phases
		 */
		enablePhases: boolean

		/**
		 * Enable milestones
		 */
		enableMilestones: boolean

		/**
		 * Enable tasks
		 */
		enableTasks: boolean

		/**
		 * Enable team members
		 */
		enableTeam: boolean

		/**
		 * Enable budget display
		 */
		enableBudget: boolean

		/**
		 * Enable timeline
		 */
		enableTimeline: boolean

		/**
		 * Enable technologies used
		 */
		enableTechnologies: boolean

		/**
		 * Enable deliverables
		 */
		enableDeliverables: boolean

		/**
		 * Enable images gallery
		 */
		enableImageGallery: boolean

		/**
		 * Default excerpt length
		 */
		defaultExcerptLength: number

		/**
		 * Default image dimensions
		 */
		defaultImageDimensions: {
			width: number
			height: number
		}
	}

	/**
	 * Category template
	 */
	categoryTemplate: {
		/**
		 * Enable category descriptions
		 */
		enableDescriptions: boolean

		/**
		 * Enable category images
		 */
		enableImages: boolean

		/**
		 * Enable project count
		 */
		enableProjectCount: boolean
	}

	/**
	 * Technology template
	 */
	technologyTemplate: {
		/**
		 * Enable technology descriptions
		 */
		enableDescriptions: boolean

		/**
		 * Enable technology icons
		 */
		enableIcons: boolean

		/**
		 * Enable project count
		 */
		enableProjectCount: boolean
	}

	/**
	 * Status template
	 */
	statusTemplate: {
		/**
		 * Enable status descriptions
		 */
		enableDescriptions: boolean

		/**
		 * Enable status colors
		 */
		enableColors: boolean

		/**
		 * Enable project count
		 */
		enableProjectCount: boolean
	}

	/**
	 * Filter template
	 */
	filterTemplate: {
		/**
		 * Enable category filtering
		 */
		enableCategoryFilter: boolean

		/**
		 * Enable technology filtering
		 */
		enableTechnologyFilter: boolean

		/**
		 * Enable status filtering
		 */
		enableStatusFilter: boolean

		/**
		 * Enable date filtering
		 */
		enableDateFilter: boolean

		/**
		 * Enable client filtering
		 */
		enableClientFilter: boolean

		/**
		 * Enable budget filtering
		 */
		enableBudgetFilter: boolean
	}

	/**
	 * SEO template
	 */
	seoTemplate: {
		/**
		 * Default meta title template
		 */
		defaultTitleTemplate: string

		/**
		 * Default meta description template
		 */
		defaultDescriptionTemplate: string

		/**
		 * Enable Open Graph
		 */
		enableOpenGraph: boolean

		/**
		 * Enable Twitter Cards
		 */
		enableTwitterCards: boolean

		/**
		 * Enable structured data
		 */
		enableStructuredData: boolean
	}

	/**
	 * Sitemap template
	 */
	sitemapTemplate: {
		/**
		 * Enable sitemap
		 */
		enable: boolean

		/**
		 * Priority levels
		 */
		priorities: {
			home: number
			projects: number
			categories: number
			technologies: number
		}

		/**
		 * Change frequencies
		 */
		changeFrequencies: {
			home: string
			projects: string
			categories: string
			technologies: string
		}
	}

	/**
	 * Custom templates
	 */
	customTemplates: {
		/**
		 * Project template path
		 */
		projectTemplatePath?: string

		/**
		 * List template path
		 */
		listTemplatePath?: string

		/**
		 * Category template path
		 */
		categoryTemplatePath?: string

		/**
		 * Technology template path
		 */
		technologyTemplatePath?: string

		/**
		 * Status template path
		 */
		statusTemplatePath?: string

		/**
		 * Home template path
		 */
		homeTemplatePath?: string
	}
}

export interface ProjectTemplateOptions {
	/**
	 * Template name
	 */
	name: string

	/**
	 * Template description
	 */
	description?: string

	/**
	 * Output path
	 */
	path?: string

	/**
	 * Include custom templates
	 */
	includeCustomTemplates?: boolean

	/**
	 * Include SEO templates
	 */
	includeSEOTemplates?: boolean

	/**
	 * Include sitemap template
	 */
	includeSitemapTemplate?: boolean

	/**
	 * Include project phases
	 */
	includePhases?: boolean

	/**
	 * Include milestones
	 */
	includeMilestones?: boolean

	/**
	 * Include tasks
	 */
	includeTasks?: boolean

	/**
	 * Include team members
	 */
	includeTeam?: boolean

	/**
	 * Include budget display
	 */
	includeBudget?: boolean

	/**
	 * Include timeline
	 */
	includeTimeline?: boolean

	/**
	 * Include technologies used
	 */
	includeTechnologies?: boolean

	/**
	 * Include deliverables
	 */
	includeDeliverables?: boolean

	/**
	 * Include image gallery
	 */
	includeImageGallery?: boolean

	/**
	 * Include categories
	 */
	includeCategories?: boolean

	/**
	 * Include technologies
	 */
	includeTechnologiesList?: boolean

	/**
	 * Include status
	 */
	includeStatus?: boolean

	/**
	 * Include filtering
	 */
	includeFiltering?: boolean

	/**
	 * Include search functionality
	 */
	includeSearch?: boolean

	/**
	 * Include social sharing
	 */
	includeSocialSharing?: boolean

	/**
	 * Include analytics
	 */
	includeAnalytics?: boolean

	/**
	 * Custom configuration
	 */
	config?: Partial<ProjectTemplateConfig>
}

export interface GeneratedProjectTemplate {
	/**
	 * Success status
	 */
	success: boolean

	/**
	 * Message
	 */
	message: string

	/**
	 * Template path
	 */
	templatePath: string

	/**
	 * Generated files
	 */
	files: string[]

	/**
	 * Template configuration
	 */
	config: ProjectTemplateConfig
}