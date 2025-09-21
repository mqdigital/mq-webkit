export interface NavigationItem {
	/**
	 * Navigation item ID
	 */
	id: string

	/**
	 * Navigation item label
	 */
	label: string

	/**
	 * Navigation item URL
	 */
	url: string

	/**
	 * Navigation item icon
	 */
	icon?: string

	/**
	 * Navigation item description
	 */
	description?: string

	/**
	 * Navigation item order
	 */
	order: number

	/**
	 * Navigation item visibility
	 */
	visible: boolean

	/**
	 * Navigation item target
	 */
	target?: '_self' | '_blank' | '_parent' | '_top'

	/**
	 * Navigation item rel attributes
	 */
	rel?: string[]

	/**
	 * Navigation item active state
	 */
	active?: boolean

	/**
	 * Navigation item disabled state
	 */
	disabled?: boolean

	/**
	 * Navigation item children
	 */
	children?: NavigationItem[]

	/**
	 * Navigation item badge
	 */
	badge?: {
		text: string
		color?: string
	}

	/**
	 * Navigation item metadata
	 */
	meta?: {
		[key: string]: any
	}
}

export interface NavigationConfig {
	/**
	 * Navigation configuration version
	 */
	version: string

	/**
	 * Navigation ID
	 */
	id: string

	/**
	 * Navigation name
	 */
	name: string

	/**
	 * Navigation description
	 */
	description?: string

	/**
	 * Navigation type
	 */
	type: 'header' | 'footer' | 'sidebar' | 'mobile' | 'breadcrumb' | 'pagination'

	/**
	 * Navigation items
	 */
	items: NavigationItem[]

	/**
	 * Navigation settings
	 */
	settings: {
		/**
		 * Enable responsive design
		 */
		responsive: boolean

		/**
		 * Enable mobile menu
		 */
		mobileMenu: boolean

		/**
		 * Enable dropdown menus
		 */
		dropdownMenus: boolean

		/**
		 * Enable mega menus
		 */
		megaMenus: boolean

		/**
		 * Enable search bar
		 */
		searchBar: boolean

		/**
		 * Enable language selector
		 */
		languageSelector: boolean

		/**
		 * Enable theme switcher
		 */
		themeSwitcher: boolean

		/**
		 * Enable user menu
		 */
		userMenu: boolean

		/**
		 * Enable notifications
		 */
		notifications: boolean

		/**
		 * Enable animations
		 */
		animations: boolean

		/**
		 * Enable sticky navigation
		 */
		sticky: boolean

		/**
		 * Enable transparent navigation
		 */
		transparent: boolean

		/**
		 * Enable scroll effects
		 */
		scrollEffects: boolean
	}

	/**
	 * Navigation styling
	 */
	styling: {
		/**
		 * Navigation theme
		 */
		theme: 'light' | 'dark' | 'auto'

		/**
		 * Navigation position
		 */
		position: 'top' | 'bottom' | 'left' | 'right' | 'fixed' | 'static'

		/**
		 * Navigation alignment
		 */
		alignment: 'left' | 'center' | 'right' | 'justify'

		/**
		 * Navigation orientation
		 */
		orientation: 'horizontal' | 'vertical'

		/**
		 * Navigation width
		 */
		width?: string

		/**
		 * Navigation height
		 */
		height?: string

		/**
		 * Navigation colors
		 */
		colors?: {
			 background?: string
			 text?: string
			 hover?: string
			 active?: string
			 border?: string
		}

		/**
		 * Navigation spacing
		 */
		spacing?: {
			 padding?: string
			 margin?: string
			 gap?: string
		}

		/**
		 * Navigation typography
		 */
		typography?: {
			 fontFamily?: string
			 fontSize?: string
			 fontWeight?: string
			 lineHeight?: string
		}

		/**
		 * Navigation effects
		 */
		effects?: {
			 shadow?: string
			 blur?: string
			 transition?: string
			 transform?: string
		}
	}

	/**
	 * Navigation breakpoints
	 */
	breakpoints?: {
		/**
		 * Mobile breakpoint
		 */
		mobile?: string

		/**
		 * Tablet breakpoint
		 */
		tablet?: string

		/**
		 * Desktop breakpoint
		 */
		desktop?: string

		/**
		 * Large desktop breakpoint
		 */
		largeDesktop?: string
	}

	/**
	 * Navigation accessibility
	 */
	accessibility: {
		/**
		 * Enable ARIA labels
		 */
		ariaLabels: boolean

		/**
		 * Enable keyboard navigation
		 */
		keyboardNavigation: boolean

		/**
		 * Enable screen reader support
		 */
		screenReader: boolean

		/**
		 * Enable high contrast mode
		 */
		highContrast: boolean

		/**
		 * Enable focus indicators
		 */
		focusIndicators: boolean

		/**
		 * Enable skip links
		 */
		skipLinks: boolean
	}

	/**
	 * Navigation integration
	 */
	integration: {
		/**
		 * Enable CMS integration
		 */
		cms: boolean

		/**
		 * Enable analytics integration
		 */
		analytics: boolean

		/**
		 * Enable SEO integration
		 */
		seo: boolean

		/**
		 * Enable social media integration
		 */
		social: boolean

		/**
		 * Enable search integration
		 */
		search: boolean

		/**
		 * Enable user management integration
		 */
		userManagement: boolean
	}
}

export interface NavigationTemplateOptions {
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
	 * Navigation types to include
	 */
	navigationTypes?: ('header' | 'footer' | 'sidebar' | 'mobile' | 'breadcrumb' | 'pagination')[]

	/**
	 * Include responsive design
	 */
	includeResponsive?: boolean

	/**
	 * Include mobile menu
	 */
	includeMobileMenu?: boolean

	/**
	 * Include dropdown menus
	 */
	includeDropdownMenus?: boolean

	/**
	 * Include mega menus
	 */
	includeMegaMenus?: boolean

	/**
	 * Include search bar
	 */
	includeSearchBar?: boolean

	/**
	 * Include language selector
	 */
	includeLanguageSelector?: boolean

	/**
	 * Include theme switcher
	 */
	includeThemeSwitcher?: boolean

	/**
	 * Include user menu
	 */
	includeUserMenu?: boolean

	/**
	 * Include notifications
	 */
	includeNotifications?: boolean

	/**
	 * Include animations
	 */
	includeAnimations?: boolean

	/**
	 * Include sticky navigation
	 */
	includeSticky?: boolean

	/**
	 * Include transparent navigation
	 */
	includeTransparent?: boolean

	/**
	 * Include scroll effects
	 */
	includeScrollEffects?: boolean

	/**
	 * Include accessibility features
	 */
	includeAccessibility?: boolean

	/**
	 * Include integration features
	 */
	includeIntegration?: boolean

	/**
	 * Custom configuration
	 */
	config?: Partial<NavigationConfig>
}

export interface GeneratedNavigationTemplate {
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
	config: NavigationConfig
}