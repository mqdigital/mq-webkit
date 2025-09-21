import type { Testimonial, CreateTestimonialRequest, UpdateTestimonialRequest } from '../../../types/models.js'
import type { TestimonialModuleConfig } from '../../../modules/testimonials/types.js'

export interface TestimonialTemplateConfig {
	/**
	 * Template version
	 */
	version: string

	/**
	 * Default display settings
	 */
	defaultSettings: {
		/**
		 * Default sort order
		 */
		defaultSort: 'newest' | 'oldest' | 'rating' | 'random'

		/**
		 * Default items per page
		 */
		defaultItemsPerPage: number

		/**
		 * Enable rating display
		 */
		enableRating: boolean

		/**
		 * Enable date display
		 */
		enableDate: boolean

		/**
		 * Enable position/company display
		 */
		enablePosition: boolean

		/**
		 * Enable avatar display
		 */
		enableAvatar: boolean

		/**
		 * Enable featured highlighting
		 */
		enableFeatured: boolean

		/**
		 * Enable verification badge
		 */
		enableVerification: boolean

		/**
		 * Enable response display
		 */
		enableResponse: boolean
	}

	/**
	 * Layout template
	 */
	layoutTemplate: {
		/**
		 * Default layout style
		 */
		defaultStyle: 'grid' | 'carousel' | 'list' | 'masonry'

		/**
		 * Enable responsive layouts
		 */
		enableResponsive: boolean

		/**
		 * Enable dark mode
		 */
		enableDarkMode: boolean

		/**
		 * Enable animations
		 */
		enableAnimations: boolean

		/**
		 * Enable hover effects
		 */
		enableHoverEffects: boolean
	}

	/**
	 * Filter template
	 */
	filterTemplate: {
		/**
		 * Enable rating filtering
		 */
		enableRatingFilter: boolean

		/**
		 * Enable date filtering
		 */
		enableDateFilter: boolean

		/**
		 * Enable featured filtering
		 */
		enableFeaturedFilter: boolean

		/**
		 * Enable service filtering
		 */
		enableServiceFilter: boolean

		/**
		 * Enable company filtering
		 */
		enableCompanyFilter: boolean

		/**
		 * Enable search functionality
		 */
		enableSearch: boolean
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
			testimonials: number
			services: number
		}

		/**
		 * Change frequencies
		 */
		changeFrequencies: {
			home: string
			testimonials: string
			services: string
		}
	}

	/**
	 * Custom templates
	 */
	customTemplates: {
		/**
		 * Testimonial template path
		 */
		testimonialTemplatePath?: string

		/**
		 * List template path
		 */
		listTemplatePath?: string

		/**
		 * Grid template path
		 */
		gridTemplatePath?: string

		/**
		 * Carousel template path
		 */
		carouselTemplatePath?: string

		/**
		 * Home template path
		 */
		homeTemplatePath?: string
	}
}

export interface TestimonialTemplateOptions {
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
	 * Include rating display
	 */
	includeRating?: boolean

	/**
	 * Include date display
	 */
	includeDate?: boolean

	/**
	 * Include position/company display
	 */
	includePosition?: boolean

	/**
	 * Include avatar display
	 */
	includeAvatar?: boolean

	/**
	 * Include featured highlighting
	 */
	includeFeatured?: boolean

	/**
	 * Include verification badge
	 */
	includeVerification?: boolean

	/**
	 * Include response display
	 */
	includeResponse?: boolean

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
	 * Layout styles to include
	 */
	layoutStyles?: ('grid' | 'carousel' | 'list' | 'masonry')[]

	/**
	 * Custom configuration
	 */
	config?: Partial<TestimonialTemplateConfig>
}

export interface GeneratedTestimonialTemplate {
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
	config: TestimonialTemplateConfig
}