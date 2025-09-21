export interface SvelteKitTemplateConfig {
	/**
	 * Template version
	 */
	version: string

	/**
	 * Default theme
	 */
	defaultTheme: 'light' | 'dark' | 'auto'

	/**
	 * Include PWA support
	 */
	includePWA: boolean

	/**
	 * Include analytics
	 */
	includeAnalytics: boolean

	/**
	 * Include testing setup
	 */
	includeTesting: boolean

	/**
	 * Include TypeScript support
	 */
	includeTypeScript: boolean

	/**
	 * Default modules to include
	 */
	defaultModules: string[]

	/**
	 * UI library to use
	 */
	uiLibrary: 'daisyui' | 'shadcn' | 'tailwind'

	/**
	 * Styling approach
	 */
	styling: 'tailwind' | 'scss' | 'css'

	/**
	 * State management
	 */
	stateManagement: 'svelte-stores' | 'tanstack-query' | 'none'

	/**
	 * Form handling
	 */
	formHandling: 'sveltekit-forms' | 'felte' | 'superforms'

	/**
	 * Animation library
	 */
	animationLibrary: 'framer-motion' | 'svelte-transitions' | 'css'

	/**
	 * Icon library
	 */
	iconLibrary: 'lucide' | 'feather' | 'heroicons'

	/**
	 * Additional dependencies
	 */
	additionalDependencies: string[]

	/**
	 * Additional dev dependencies
	 */
	additionalDevDependencies: string[]

	/**
	 * Custom scripts
	 */
	scripts: Record<string, string>

	/**
	 * Custom configuration
	 */
	config: {
		/**
		 * Vite configuration
		 */
		vite?: any

		/**
		 * Tailwind configuration
		 */
		tailwind?: any

		/**
		 * SvelteKit configuration
		 */
		svelte?: any

		/**
		 * TypeScript configuration
		 */
		typescript?: any
	}
}

export interface TemplateOptions {
	/**
	 * Project name
	 */
	name: string

	/**
	 * Project description
	 */
	description?: string

	/**
	 * Output path
	 */
	path?: string

	/**
	 * Theme
	 */
	theme?: 'light' | 'dark' | 'auto'

	/**
	 * Modules to include
	 */
	modules?: string[]

	/**
	 * Include PWA
	 */
	pwa?: boolean

	/**
	 * Include analytics
	 */
	analytics?: boolean

	/**
	 * Include testing
	 */
	testing?: boolean

	/**
	 * Include TypeScript
	 */
	typescript?: boolean

	/**
	 * UI library
	 */
	uiLibrary?: 'daisyui' | 'shadcn' | 'tailwind'

	/**
	 * State management
	 */
	stateManagement?: 'svelte-stores' | 'tanstack-query' | 'none'

	/**
	 * Form handling
	 */
	formHandling?: 'sveltekit-forms' | 'felte' | 'superforms'

	/**
	 * Animation library
	 */
	animationLibrary?: 'framer-motion' | 'svelte-transitions' | 'css'

	/**
	 * Icon library
	 */
	iconLibrary?: 'lucide' | 'feather' | 'heroicons'

	/**
	 * Additional dependencies
	 */
	dependencies?: string[]

	/**
	 * Additional dev dependencies
	 */
	devDependencies?: string[]

	/**
	 * Custom configuration
	 */
	config?: {
		vite?: any
		tailwind?: any
		svelte?: any
		typescript?: any
	}
}

export interface GeneratedProject {
	/**
	 * Success status
	 */
	success: boolean

	/**
	 * Message
	 */
	message: string

	/**
	 * Project path
	 */
	projectPath: string

	/**
	 * Generated files
	 */
	files: string[]

	/**
	 * Dependencies installed
	 */
	dependencies: string[]

	/**
	 * Dev dependencies installed
	 */
	devDependencies: string[]
}

export interface ModuleConfig {
	/**
	 * Module name
	 */
	name: string

	/**
	 * Module description
	 */
	description: string

	/**
	 * Files to generate
	 */
	files: {
		components: string[]
		pages: string[]
		api: string[]
		types: string[]
		utils: string[]
	}

	/**
	 * Dependencies required
	 */
	dependencies: string[]

	/**
	 * Dev dependencies required
	 */
	devDependencies: string[]

	/**
	 * Configuration options
	 */
	options: Record<string, any>
}

export interface SiteConfig {
	/**
	 * Site name
	 */
	name: string

	/**
	 * Site description
	 */
	description: string

	/**
	 * Site URL
	 */
	url: string

	/**
	 * Author name
	 */
	author: string

	/**
	 * Author email
	 */
	authorEmail: string

	/**
	 * Social links
	 */
	social: {
		twitter?: string
		github?: string
		linkedin?: string
		instagram?: string
		facebook?: string
		youtube?: string
	}

	/**
	 * Navigation items
	 */
	navigation: Array<{
		href: string
		label: string
		children?: Array<{
			href: string
			label: string
		}>
	}>

	/**
	 * Footer links
	 */
	footer: {
		quickLinks: Array<{
			href: string
			label: string
		}>
		legal: Array<{
			href: string
			label: string
		}>
	}

	/**
	 * SEO settings
	 */
	seo: {
		title?: string
		description?: string
		keywords?: string[]
		ogImage?: string
		twitterCard?: string
	}

	/**
	 * Analytics settings
	 */
	analytics?: {
		googleAnalyticsId?: string
		plausibleAnalyticsId?: string
		umamiAnalyticsId?: string
	}
}

export interface ComponentGenerationOptions {
	/**
	 * Component name
	 */
	name: string

	/**
	 * Component type
	 */
	type: 'ui' | 'layout' | 'module' | 'page'

	/**
	 * Component description
	 */
	description?: string

	/**
	 * Props to accept
	 */
	props?: Array<{
		name: string
		type: string
		default?: any
		required?: boolean
		description?: string
	}>

	/**
	 * Slots to support
	 */
	slots?: string[]

	/**
	 * Events to emit
	 */
	events?: string[]

	/**
	 * Dependencies required
	 */
	dependencies?: string[]

	/**
	 * Additional imports
	 */
	imports?: string[]

	/**
	 * Template content
	 */
	template?: string

	/**
	 * Script content
	 */
	script?: string

	/**
	 * Style content
	 */
	style?: string
}

export interface PageGenerationOptions {
	/**
	 * Page path
	 */
	path: string

	/**
	 * Page title
	 */
	title: string

	/**
	 * Page description
	 */
	description?: string

	/**
	 * Layout to use
	 */
	layout?: string

	/**
	 * Components to include
	 */
	components?: string[]

	/**
	 * Page content
	 */
	content?: string

	/**
	 * Server load function
	 */
	serverLoad?: string

	/**
	 * Universal load function
	 */
	universalLoad?: string

	/**
	 * Actions
	 */
	actions?: {
		name: string
		method: 'GET' | 'POST' | 'PUT' | 'DELETE'
		handler: string
	}[]
}

export interface APIEndpointGenerationOptions {
	/**
	 * Endpoint path
	 */
	path: string

	/**
	 * HTTP method
	 */
	method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH'

	/**
	 * Endpoint description
	 */
	description?: string

	/**
	 * Request schema
	 */
	requestSchema?: any

	/**
	 * Response schema
	 */
	responseSchema?: any

	/**
	 * Handler function
	 */
	handler: string

	/**
	 * Middleware to apply
	 */
	middleware?: string[]

	/**
	 * Authentication required
	 */
	authRequired?: boolean

	/**
	 * Rate limiting
	 */
	rateLimit?: {
		window: string
		max: number
	}
}