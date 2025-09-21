import type { BlogPost, CreateBlogRequest, UpdateBlogRequest } from '../../../types/models.js'
import type { BlogModuleConfig } from '../../../modules/blog/types.js'

export interface BlogTemplateConfig {
	/**
	 * Template version
	 */
	version: string

	/**
	 * Default author
	 */
	defaultAuthor: string

	/**
	 * Blog post template
	 */
	postTemplate: {
		/**
		 * Default status
		 */
		defaultStatus: 'draft' | 'published' | 'archived'

		/**
		 * Enable comments
		 */
		enableComments: boolean

		/**
		 * Enable reading time
		 */
		enableReadingTime: boolean

		/**
		 * Enable table of contents
		 */
		enableTableOfContents: boolean

		/**
		 * Enable related posts
		 */
		enableRelatedPosts: boolean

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
		 * Enable category post count
		 */
		enablePostCount: boolean
	}

	/**
	 * Tag template
	 */
	tagTemplate: {
		/**
		 * Enable tag descriptions
		 */
		enableDescriptions: boolean

		/**
		 * Enable tag images
		 */
		enableImages: boolean

		/**
		 * Enable tag post count
		 */
		enablePostCount: boolean
	}

	/**
	 * Archive template
	 */
	archiveTemplate: {
		/**
		 * Group by year
		 */
		groupByYear: boolean

		/**
		 * Group by month
		 */
		groupByMonth: boolean

		/**
		 * Enable post count
		 */
		enablePostCount: boolean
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
	 * RSS template
	 */
	rssTemplate: {
		/**
		 * Enable RSS feed
		 */
		enable: boolean

		/**
		 * Feed title
		 */
		feedTitle: string

		/**
		 * Feed description
		 */
		feedDescription: string

		/**
		 * Maximum items in feed
		 */
		maxItems: number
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
			posts: number
			categories: number
			tags: number
			archives: number
		}

		/**
		 * Change frequencies
		 */
		changeFrequencies: {
			home: string
			posts: string
			categories: string
			tags: string
			archives: string
		}
	}

	/**
	 * Custom templates
	 */
	customTemplates: {
		/**
		 * Post template path
		 */
		postTemplatePath?: string

		/**
		 * Category template path
		 */
		categoryTemplatePath?: string

		/**
		 * Tag template path
		 */
		tagTemplatePath?: string

		/**
		 * Archive template path
		 */
		archiveTemplatePath?: string

		/**
		 * List template path
		 */
		listTemplatePath?: string

		/**
		 * Home template path
		 */
		homeTemplatePath?: string
	}
}

export interface BlogTemplateOptions {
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
	 * Include RSS template
	 */
	includeRSSTemplate?: boolean

	/**
	 * Include sitemap template
	 */
	includeSitemapTemplate?: boolean

	/**
	 * Include comment system
	 */
	includeCommentSystem?: boolean

	/**
	 * Include analytics
	 */
	includeAnalytics?: boolean

	/**
	 * Include social sharing
	 */
	includeSocialSharing?: boolean

	/**
	 * Include search functionality
	 */
	includeSearch?: boolean

	/**
	 * Include filtering
	 */
	includeFiltering?: boolean

	/**
	 * Include pagination
	 */
	includePagination?: boolean

	/**
	 * Include categories
	 */
	includeCategories?: boolean

	/**
	 * Include tags
	 */
	includeTags?: boolean

	/**
	 * Include archives
	 */
	includeArchives?: boolean

	/**
	 * Include related posts
	 */
	includeRelatedPosts?: boolean

	/**
	 * Include reading time
	 */
	includeReadingTime?: boolean

	/**
	 * Include table of contents
	 */
	includeTableOfContents?: boolean

	/**
	 * Custom configuration
	 */
	config?: Partial<BlogTemplateConfig>
}

export interface GeneratedBlogTemplate {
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
	config: BlogTemplateConfig
}