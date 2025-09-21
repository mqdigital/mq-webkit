import type { CaseStudy, CreateCaseStudyRequest, UpdateCaseStudyRequest } from '../../../types/models.js'
import type { CaseStudyModuleConfig } from '../../../modules/case-studies/types.js'

export interface CaseStudyTemplateConfig {
	/**
	 * Template version
	 */
	version: string

	/**
	 * Default client name
	 */
	defaultClient: string

	/**
	 * Case study template
	 */
	caseStudyTemplate: {
		/**
		 * Default status
		 */
		defaultStatus: 'draft' | 'published' | 'archived'

		/**
		 * Enable challenge/solution format
		 */
		enableChallengeSolution: boolean

		/**
		 * Enable results section
		 */
		enableResults: boolean

		/**
		 * Enable testimonials
		 */
		enableTestimonials: boolean

		/**
		 * Enable metrics display
		 */
		enableMetrics: boolean

		/**
		 * Enable timeline
		 */
		enableTimeline: boolean

		/**
		 * Enable technologies used
		 */
		enableTechnologies: boolean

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
		 * Enable case study count
		 */
		enableCaseStudyCount: boolean
	}

	/**
	 * Industry template
	 */
	industryTemplate: {
		/**
		 * Enable industry descriptions
		 */
		enableDescriptions: boolean

		/**
		 * Enable industry images
		 */
		enableImages: boolean

		/**
		 * Enable case study count
		 */
		enableCaseStudyCount: boolean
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
		 * Enable industry filtering
		 */
		enableIndustryFilter: boolean

		/**
		 * Enable technology filtering
		 */
		enableTechnologyFilter: boolean

		/**
		 * Enable date filtering
		 */
		enableDateFilter: boolean

		/**
		 * Enable client filtering
		 */
		enableClientFilter: boolean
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
			caseStudies: number
			categories: number
			industries: number
		}

		/**
		 * Change frequencies
		 */
		changeFrequencies: {
			 home: string
			 caseStudies: string
			 categories: string
			 industries: string
		 }
	}

	/**
	 * Custom templates
	 */
	customTemplates: {
		/**
		 * Case study template path
		 */
		caseStudyTemplatePath?: string

		/**
		 * List template path
		 */
		listTemplatePath?: string

		/**
		 * Category template path
		 */
		categoryTemplatePath?: string

		/**
		 * Industry template path
		 */
		industryTemplatePath?: string

		/**
		 * Home template path
		 */
		homeTemplatePath?: string
	}
}

export interface CaseStudyTemplateOptions {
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
	 * Include challenge/solution format
	 */
	includeChallengeSolution?: boolean

	/**
	 * Include results section
	 */
	includeResults?: boolean

	/**
	 * Include testimonials
	 */
	includeTestimonials?: boolean

	/**
	 * Include metrics display
	 */
	includeMetrics?: boolean

	/**
	 * Include timeline
	 */
	includeTimeline?: boolean

	/**
	 * Include technologies used
	 */
	includeTechnologies?: boolean

	/**
	 * Include image gallery
	 */
	includeImageGallery?: boolean

	/**
	 * Include categories
	 */
	includeCategories?: boolean

	/**
	 * Include industries
	 */
	includeIndustries?: boolean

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
	config?: Partial<CaseStudyTemplateConfig>
}

export interface GeneratedCaseStudyTemplate {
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
	config: CaseStudyTemplateConfig
}