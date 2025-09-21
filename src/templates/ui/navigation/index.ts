import { mkdirSync, writeFileSync, existsSync } from 'fs'
import { join, dirname } from 'path'
import type { NavigationConfig, NavigationTemplateOptions, GeneratedNavigationTemplate, NavigationItem } from './types.js'

export class NavigationTemplateGenerator {
	private config: NavigationConfig

	constructor(config?: Partial<NavigationConfig>) {
		this.config = {
			version: '1.0.0',
			id: 'main-navigation',
			name: 'Main Navigation',
			type: 'header',
			items: [],
			settings: {
				responsive: true,
				mobileMenu: true,
				dropdownMenus: true,
				megaMenus: true,
				searchBar: true,
				languageSelector: true,
				themeSwitcher: true,
				userMenu: true,
				notifications: true,
				animations: true,
				sticky: true,
				transparent: false,
				scrollEffects: true
			},
			styling: {
				theme: 'light',
				position: 'top',
				alignment: 'center',
				orientation: 'horizontal',
				colors: {
					background: '#ffffff',
					text: '#333333',
					hover: '#f0f0f0',
					active: '#007bff',
					border: '#e0e0e0'
				},
				spacing: {
					padding: '1rem',
					margin: '0',
					gap: '1rem'
				},
				typography: {
					fontFamily: 'Arial, sans-serif',
					fontSize: '1rem',
					fontWeight: 'normal',
					lineHeight: '1.5'
				},
				effects: {
					shadow: '0 2px 4px rgba(0,0,0,0.1)',
					blur: '0',
					transition: 'all 0.3s ease',
					transform: 'none'
				}
			},
			breakpoints: {
				mobile: '768px',
				tablet: '1024px',
				desktop: '1200px',
				largeDesktop: '1600px'
			},
			accessibility: {
				ariaLabels: true,
				keyboardNavigation: true,
				screenReader: true,
				highContrast: true,
				focusIndicators: true,
				skipLinks: true
			},
			integration: {
				cms: true,
				analytics: true,
				seo: true,
				social: true,
				search: true,
				userManagement: true
			},
			...config
		}
	}

	async generateTemplate(projectName: string, options: NavigationTemplateOptions = {}): Promise<GeneratedNavigationTemplate> {
		const {
			path = './templates/navigation',
			navigationTypes = ['header', 'footer', 'mobile', 'breadcrumb'],
			includeResponsive = true,
			includeMobileMenu = true,
			includeDropdownMenus = true,
			includeMegaMenus = true,
			includeSearchBar = true,
			includeLanguageSelector = true,
			includeThemeSwitcher = true,
			includeUserMenu = true,
			includeNotifications = true,
			includeAnimations = true,
			includeSticky = true,
			includeTransparent = false,
			includeScrollEffects = true,
			includeAccessibility = true,
			includeIntegration = true,
			config: customConfig = {}
		} = options

		// Merge custom configuration
		const finalConfig = { ...this.config, ...customConfig }

		const templatePath = join(path, projectName)
		const generatedFiles: string[] = []

		try {
			// Create template directory structure
			this.createDirectoryStructure(templatePath)

			// Generate navigation templates
			navigationTypes.forEach(type => {
				switch (type) {
					case 'header':
						this.generateHeaderTemplate(templatePath, finalConfig, {
							includeResponsive,
							includeMobileMenu,
							includeDropdownMenus,
							includeMegaMenus,
							includeSearchBar,
							includeLanguageSelector,
							includeThemeSwitcher,
							includeUserMenu,
							includeNotifications,
							includeSticky,
							includeTransparent,
							includeScrollEffects
						})
						break
					case 'footer':
						this.generateFooterTemplate(templatePath, finalConfig)
						break
					case 'mobile':
						this.generateMobileTemplate(templatePath, finalConfig, {
							includeSearchBar,
							includeLanguageSelector,
							includeThemeSwitcher,
							includeUserMenu,
							includeNotifications
						})
						break
					case 'breadcrumb':
						this.generateBreadcrumbTemplate(templatePath, finalConfig)
						break
					case 'pagination':
						this.generatePaginationTemplate(templatePath, finalConfig)
						break
				}
			})

			// Generate component templates
			this.generateComponentTemplates(templatePath, finalConfig, {
				includeDropdownMenus,
				includeMegaMenus,
				includeSearchBar,
				includeLanguageSelector,
				includeThemeSwitcher,
				includeUserMenu,
				includeNotifications,
				includeAnimations,
				includeAccessibility,
				includeIntegration
			})

			// Generate accessibility templates
			if (includeAccessibility) {
				this.generateAccessibilityTemplates(templatePath, finalConfig)
			}

			// Generate configuration file
			this.generateConfigFile(templatePath, finalConfig)

			// Generate documentation
			this.generateDocumentation(templatePath, finalConfig)

			return {
				success: true,
				message: `Navigation template '${projectName}' generated successfully`,
				templatePath,
				files: generatedFiles,
				config: finalConfig
			}
		} catch (error) {
			return {
				success: false,
				message: `Failed to generate navigation template: ${error instanceof Error ? error.message : 'Unknown error'}`,
				templatePath,
				files: generatedFiles,
				config: finalConfig
			}
		}
	}

	private createDirectoryStructure(basePath: string): void {
		const directories = [
			'templates',
			'components',
			'styles',
			'scripts',
			'assets',
			'config'
		]

		directories.forEach(dir => {
			const fullPath = join(basePath, dir)
			if (!existsSync(fullPath)) {
				mkdirSync(fullPath, { recursive: true })
			}
		})
	}

	private generateHeaderTemplate(basePath: string, config: NavigationConfig, options: {
		includeResponsive: boolean
		includeMobileMenu: boolean
		includeDropdownMenus: boolean
		includeMegaMenus: boolean
		includeSearchBar: boolean
		includeLanguageSelector: boolean
		includeThemeSwitcher: boolean
		includeUserMenu: boolean
		includeNotifications: boolean
		includeSticky: boolean
		includeTransparent: boolean
		includeScrollEffects: boolean
	}): void {
		const template = `
<!-- header.html -->
<header class="header{{#if config.settings.sticky}} header--sticky{{/if}}{{#if config.settings.transparent}} header--transparent{{/if}}{{#if config.settings.scrollEffects}} header--scroll-effects{{/if}}" role="banner">
	${options.includeAccessibility ? `
	<a href="#main-content" class="skip-link">Skip to main content</a>
	` : ''}

	<div class="header__container">
		<div class="header__logo">
			<a href="/" class="header__logo-link">
				{{#if siteLogo}}
				<img src="{{ siteLogo }}" alt="{{ siteName }}" class="header__logo-image">
				{{else}}
				<span class="header__logo-text">{{ siteName }}</span>
				{{/if}}
			</a>
		</div>

		<nav class="header__nav" role="navigation" aria-label="Main navigation">
			<ul class="header__nav-list">
				{{#each items}}
				<li class="header__nav-item{{#if active}} header__nav-item--active{{/if}}{{#if children}} header__nav-item--has-dropdown{{/if}}">
					<a href="{{ url }}" class="header__nav-link"{{#if target}} target="{{ target }}"{{/if}}{{#if rel}} rel="{{ rel }}"{{/if}}>
						{{#if icon}}
						<span class="header__nav-icon">{{ icon }}</span>
						{{/if}}
						<span class="header__nav-text">{{ label }}</span>
						{{#if badge}}
						<span class="header__nav-badge"{{#if badge.color}} style="background-color: {{ badge.color }}"{{/if}}>{{ badge.text }}</span>
						{{/if}}
					</a>

					{{#if children}}
					<div class="header__dropdown">
						<ul class="header__dropdown-list">
							{{#each children}}
							<li class="header__dropdown-item{{#if active}} header__dropdown-item--active{{/if}}">
								<a href="{{ url }}" class="header__dropdown-link"{{#if target}} target="{{ target }}"{{/if}}{{#if rel}} rel="{{ rel }}"{{/if}}>
									{{#if icon}}
									<span class="header__dropdown-icon">{{ icon }}</span>
									{{/if}}
									<span class="header__dropdown-text">{{ label }}</span>
									{{#if badge}}
									<span class="header__dropdown-badge"{{#if badge.color}} style="background-color: {{ badge.color }}"{{/if}}>{{ badge.text }}</span>
									{{/if}}
								</a>
							</li>
							{{/each}}
						</ul>
					</div>
					{{/if}}
				</li>
				{{/each}}
			</ul>
		</nav>

		<div class="header__actions">
			${options.includeSearchBar ? `
			<div class="header__search">
				<form class="header__search-form" action="/search" method="GET">
					<input type="search" name="q" class="header__search-input" placeholder="Search..." aria-label="Search">
					<button type="submit" class="header__search-button" aria-label="Submit search">
						<span class="header__search-icon">🔍</span>
					</button>
				</form>
			</div>
			` : ''}

			${options.includeLanguageSelector ? `
			<div class="header__language">
				<button class="header__language-button" aria-label="Select language">
					<span class="header__language-current">{{ currentLanguage }}</span>
					<span class="header__language-icon">▼</span>
				</button>
				<div class="header__language-dropdown">
					{{#each languages}}
					<a href="{{ url }}" class="header__language-option{{#if active}} header__language-option--active{{/if}}" lang="{{ code }}">
						{{ name }}
					</a>
					{{/each}}
				</div>
			</div>
			` : ''}

			${options.includeThemeSwitcher ? `
			<div class="header__theme">
				<button class="header__theme-button" aria-label="Toggle theme">
					<span class="header__theme-icon">🌙</span>
				</button>
			</div>
			` : ''}

			${options.includeNotifications ? `
			<div class="header__notifications">
				<button class="header__notifications-button" aria-label="Notifications">
					<span class="header__notifications-icon">🔔</span>
					{{#if notificationCount}}
					<span class="header__notifications-count">{{ notificationCount }}</span>
					{{/if}}
				</button>
				<div class="header__notifications-dropdown">
					<div class="header__notifications-header">
						<h3>Notifications</h3>
						<button class="header__notifications-clear">Clear all</button>
					</div>
					<div class="header__notifications-list">
						{{#each notifications}}
						<div class="header__notification{{#if unread}} header__notification--unread{{/if}}">
							<div class="header__notification-content">
								<h4>{{ title }}</h4>
								<p>{{ message }}</p>
							</div>
							<div class="header__notification-meta">
								<span class="header__notification-time">{{ time }}</span>
							</div>
						</div>
						{{/each}}
					</div>
				</div>
			</div>
			` : ''}

			${options.includeUserMenu ? `
			<div class="header__user">
				<button class="header__user-button" aria-label="User menu">
					{{#if user.avatar}}
					<img src="{{ user.avatar }}" alt="{{ user.name }}" class="header__user-avatar">
					{{else}}
					<span class="header__user-avatar">{{ user.name | initials }}</span>
					{{/if}}
					<span class="header__user-name">{{ user.name }}</span>
					<span class="header__user-icon">▼</span>
				</button>
				<div class="header__user-dropdown">
					<div class="header__user-info">
						{{#if user.avatar}}
						<img src="{{ user.avatar }}" alt="{{ user.name }}" class="header__user-info-avatar">
						{{else}}
						<span class="header__user-info-avatar">{{ user.name | initials }}</span>
						{{/if}}
						<div class="header__user-info-text">
							<h4>{{ user.name }}</h4>
							<p>{{ user.email }}</p>
						</div>
					</div>
					<ul class="header__user-menu">
						{{#each userMenu}}
						<li class="header__user-menu-item">
							<a href="{{ url }}" class="header__user-menu-link">
								{{#if icon}}
								<span class="header__user-menu-icon">{{ icon }}</span>
								{{/if}}
								<span class="header__user-menu-text">{{ label }}</span>
							</a>
						</li>
						{{/each}}
					</ul>
				</div>
			</div>
			` : ''}

			${options.includeMobileMenu ? `
			<button class="header__mobile-toggle" aria-label="Toggle mobile menu" aria-expanded="false" aria-controls="mobile-menu">
				<span class="header__mobile-toggle-icon"></span>
				<span class="header__mobile-toggle-icon"></span>
				<span class="header__mobile-toggle-icon"></span>
			</button>
			` : ''}
		</div>
	</div>
</header>
`

		this.writeFile(basePath, 'templates/header.html', template)
	}

	private generateFooterTemplate(basePath: string, config: NavigationConfig): void {
		const template = `
<!-- footer.html -->
<footer class="footer" role="contentinfo">
	<div class="footer__container">
		<div class="footer__content">
			{{#each footerSections}}
			<div class="footer__section">
				<h3 class="footer__section-title">{{ title }}</h3>
				{{#if links}}
				<ul class="footer__links">
					{{#each links}}
					<li class="footer__link-item">
						<a href="{{ url }}" class="footer__link"{{#if target}} target="{{ target }}"{{/if}}{{#if rel}} rel="{{ rel }}"{{/if}}>
							{{ label }}
						</a>
					</li>
					{{/each}}
				</ul>
				{{/if}}
				{{#if content}}
				<div class="footer__section-content">
					{{ content }}
				</div>
				{{/if}}
			</div>
			{{/each}}
		</div>

		<div class="footer__bottom">
			<div class="footer__copyright">
				<p>&copy; {{ currentYear }} {{ siteName }}. All rights reserved.</p>
			</div>

			<div class="footer__legal">
				{{#each legalLinks}}
				<a href="{{ url }}" class="footer__legal-link">{{ label }}</a>
				{{/each}}
			</div>

			<div class="footer__social">
				{{#each socialLinks}}
				<a href="{{ url }}" class="footer__social-link"{{#if target}} target="{{ target }}"{{/if}}{{#if rel}} rel="{{ rel }}"{{/if}}>
					<span class="footer__social-icon">{{ icon }}</span>
					<span class="footer__social-label">{{ label }}</span>
				</a>
				{{/each}}
			</div>
		</div>
	</div>
</footer>
`

		this.writeFile(basePath, 'templates/footer.html', template)
	}

	private generateMobileTemplate(basePath: string, config: NavigationConfig, options: {
		includeSearchBar: boolean
		includeLanguageSelector: boolean
		includeThemeSwitcher: boolean
		includeUserMenu: boolean
		includeNotifications: boolean
	}): void {
		const template = `
<!-- mobile-menu.html -->
<div class="mobile-menu" id="mobile-menu" role="navigation" aria-label="Mobile navigation">
	<div class="mobile-menu__header">
		<div class="mobile-menu__logo">
			<a href="/" class="mobile-menu__logo-link">
				{{#if siteLogo}}
				<img src="{{ siteLogo }}" alt="{{ siteName }}" class="mobile-menu__logo-image">
				{{else}}
				<span class="mobile-menu__logo-text">{{ siteName }}</span>
				{{/if}}
			</a>
		</div>
		<button class="mobile-menu__close" aria-label="Close mobile menu">
			<span class="mobile-menu__close-icon">×</span>
		</button>
	</div>

	${options.includeSearchBar ? `
	<div class="mobile-menu__search">
		<form class="mobile-menu__search-form" action="/search" method="GET">
			<input type="search" name="q" class="mobile-menu__search-input" placeholder="Search..." aria-label="Search">
			<button type="submit" class="mobile-menu__search-button" aria-label="Submit search">
				<span class="mobile-menu__search-icon">🔍</span>
			</button>
		</form>
	</div>
	` : ''}

	<nav class="mobile-menu__nav">
		<ul class="mobile-menu__nav-list">
			{{#each items}}
			<li class="mobile-menu__nav-item{{#if active}} mobile-menu__nav-item--active{{/if}}{{#if children}} mobile-menu__nav-item--has-dropdown{{/if}}">
				<a href="{{ url }}" class="mobile-menu__nav-link"{{#if target}} target="{{ target }}"{{/if}}{{#if rel}} rel="{{ rel }}"{{/if}}>
					{{#if icon}}
					<span class="mobile-menu__nav-icon">{{ icon }}</span>
					{{/if}}
					<span class="mobile-menu__nav-text">{{ label }}</span>
					{{#if badge}}
					<span class="mobile-menu__nav-badge"{{#if badge.color}} style="background-color: {{ badge.color }}"{{/if}}>{{ badge.text }}</span>
					{{/if}}
				</a>

				{{#if children}}
				<button class="mobile-menu__dropdown-toggle" aria-expanded="false">
					<span class="mobile-menu__dropdown-icon">▼</span>
				</button>
				<div class="mobile-menu__dropdown">
					<ul class="mobile-menu__dropdown-list">
						{{#each children}}
						<li class="mobile-menu__dropdown-item{{#if active}} mobile-menu__dropdown-item--active{{/if}}">
							<a href="{{ url }}" class="mobile-menu__dropdown-link"{{#if target}} target="{{ target }}"{{/if}}{{#if rel}} rel="{{ rel }}"{{/if}}>
								{{#if icon}}
								<span class="mobile-menu__dropdown-icon">{{ icon }}</span>
								{{/if}}
								<span class="mobile-menu__dropdown-text">{{ label }}</span>
								{{#if badge}}
								<span class="mobile-menu__dropdown-badge"{{#if badge.color}} style="background-color: {{ badge.color }}"{{/if}}>{{ badge.text }}</span>
								{{/if}}
							</a>
						</li>
						{{/each}}
					</ul>
				</div>
				{{/if}}
			</li>
			{{/each}}
		</ul>
	</nav>

	<div class="mobile-menu__actions">
		${options.includeLanguageSelector ? `
		<div class="mobile-menu__language">
			<button class="mobile-menu__language-button" aria-label="Select language">
				<span class="mobile-menu__language-current">{{ currentLanguage }}</span>
				<span class="mobile-menu__language-icon">▼</span>
			</button>
			<div class="mobile-menu__language-dropdown">
				{{#each languages}}
				<a href="{{ url }}" class="mobile-menu__language-option{{#if active}} mobile-menu__language-option--active{{/if}}" lang="{{ code }}">
					{{ name }}
				</a>
				{{/each}}
			</div>
		</div>
		` : ''}

		${options.includeThemeSwitcher ? `
		<div class="mobile-menu__theme">
			<button class="mobile-menu__theme-button" aria-label="Toggle theme">
				<span class="mobile-menu__theme-icon">🌙</span>
				<span class="mobile-menu__theme-text">Dark Mode</span>
			</button>
		</div>
		` : ''}

		${options.includeUserMenu ? `
		<div class="mobile-menu__user">
			<a href="{{ user.profileUrl }}" class="mobile-menu__user-link">
				{{#if user.avatar}}
				<img src="{{ user.avatar }}" alt="{{ user.name }}" class="mobile-menu__user-avatar">
				{{else}}
				<span class="mobile-menu__user-avatar">{{ user.name | initials }}</span>
				{{/if}}
				<span class="mobile-menu__user-name">{{ user.name }}</span>
			</a>
		</div>
		` : ''}

		${options.includeNotifications ? `
		<div class="mobile-menu__notifications">
			<a href="{{ notificationsUrl }}" class="mobile-menu__notifications-link">
				<span class="mobile-menu__notifications-icon">🔔</span>
				<span class="mobile-menu__notifications-text">Notifications</span>
				{{#if notificationCount}}
				<span class="mobile-menu__notifications-count">{{ notificationCount }}</span>
				{{/if}}
			</a>
		</div>
		` : ''}
	</div>
</div>
`

		this.writeFile(basePath, 'templates/mobile-menu.html', template)
	}

	private generateBreadcrumbTemplate(basePath: string, config: NavigationConfig): void {
		const template = `
<!-- breadcrumb.html -->
<nav class="breadcrumb" role="navigation" aria-label="Breadcrumb">
	<ol class="breadcrumb__list">
		{{#each breadcrumbs}}
		<li class="breadcrumb__item{{#if @last}} breadcrumb__item--current{{/if}}">
			{{#if @last}}
			<span class="breadcrumb__current" aria-current="page">{{ label }}</span>
			{{else}}
			<a href="{{ url }}" class="breadcrumb__link">{{ label }}</a>
			{{/if}}
		</li>
		{{/each}}
	</ol>
</nav>
`

		this.writeFile(basePath, 'templates/breadcrumb.html', template)
	}

	private generatePaginationTemplate(basePath: string, config: NavigationConfig): void {
		const template = `
<!-- pagination.html -->
<nav class="pagination" role="navigation" aria-label="Pagination">
	{{#if hasPrevious}}
	<a href="{{ previousPageUrl }}" class="pagination__prev" aria-label="Previous page">
		<span class="pagination__prev-icon">←</span>
		<span class="pagination__prev-text">Previous</span>
	</a>
	{{/if}}

	<div class="pagination__pages">
		{{#if showFirst}}
		<a href="{{ firstPageUrl }}" class="pagination__page" aria-label="First page">1</a>
		{{#if showEllipsisBefore}}
		<span class="pagination__ellipsis">...</span>
		{{/if}}
		{{/if}}

		{{#each pages}}
		<a href="{{ url }}" class="pagination__page{{#if active}} pagination__page--active{{/if}}"{{#if active}} aria-current="page"{{/if}}>
			{{ number }}
		</a>
		{{/each}}

		{{#if showLast}}
		{{#if showEllipsisAfter}}
		<span class="pagination__ellipsis">...</span>
		{{/if}}
		<a href="{{ lastPageUrl }}" class="pagination__page" aria-label="Last page">{{ totalPages }}</a>
		{{/if}}
	</div>

	{{#if hasNext}}
	<a href="{{ nextPageUrl }}" class="pagination__next" aria-label="Next page">
		<span class="pagination__next-text">Next</span>
		<span class="pagination__next-icon">→</span>
	</a>
	{{/if}}
</nav>
`

		this.writeFile(basePath, 'templates/pagination.html', template)
	}

	private generateComponentTemplates(basePath: string, config: NavigationConfig, options: {
		includeDropdownMenus: boolean
		includeMegaMenus: boolean
		includeSearchBar: boolean
		includeLanguageSelector: boolean
		includeThemeSwitcher: boolean
		includeUserMenu: boolean
		includeNotifications: boolean
		includeAnimations: boolean
		includeAccessibility: boolean
		includeIntegration: boolean
	}): void {
		// Dropdown menu component
		if (options.includeDropdownMenus) {
			const dropdownTemplate = `
<!-- dropdown-menu.html -->
<div class="dropdown-menu">
	<button class="dropdown-menu__toggle" aria-expanded="false" aria-haspopup="true">
		<span class="dropdown-menu__toggle-text">{{ label }}</span>
		<span class="dropdown-menu__toggle-icon">▼</span>
	</button>
	<div class="dropdown-menu__menu" role="menu">
		{{#each items}}
		<a href="{{ url }}" class="dropdown-menu__item" role="menuitem"{{#if target}} target="{{ target }}"{{/if}}{{#if rel}} rel="{{ rel }}"{{/if}}>
			{{#if icon}}
			<span class="dropdown-menu__item-icon">{{ icon }}</span>
			{{/if}}
			<span class="dropdown-menu__item-text">{{ label }}</span>
			{{#if badge}}
			<span class="dropdown-menu__item-badge"{{#if badge.color}} style="background-color: {{ badge.color }}"{{/if}}>{{ badge.text }}</span>
			{{/if}}
		</a>
		{{/each}}
	</div>
</div>
`
			this.writeFile(basePath, 'components/dropdown-menu.html', dropdownTemplate)
		}

		// Mega menu component
		if (options.includeMegaMenus) {
			const megaMenuTemplate = `
<!-- mega-menu.html -->
<div class="mega-menu">
	<button class="mega-menu__toggle" aria-expanded="false" aria-haspopup="true">
		<span class="mega-menu__toggle-text">{{ label }}</span>
		<span class="mega-menu__toggle-icon">▼</span>
	</button>
	<div class="mega-menu__content" role="menu">
		{{#each columns}}
		<div class="mega-menu__column">
			<h3 class="mega-menu__column-title">{{ title }}</h3>
			{{#if items}}
			<ul class="mega-menu__column-items">
				{{#each items}}
				<li class="mega-menu__column-item">
					<a href="{{ url }}" class="mega-menu__column-link" role="menuitem"{{#if target}} target="{{ target }}"{{/if}}{{#if rel}} rel="{{ rel }}"{{/if}}>
						{{#if icon}}
						<span class="mega-menu__column-icon">{{ icon }}</span>
						{{/if}}
						<span class="mega-menu__column-text">{{ label }}</span>
						{{#if badge}}
						<span class="mega-menu__column-badge"{{#if badge.color}} style="background-color: {{ badge.color }}"{{/if}}>{{ badge.text }}</span>
						{{/if}}
					</a>
				</li>
				{{/each}}
			</ul>
			{{/if}}
			{{#if content}}
			<div class="mega-menu__column-content">
				{{ content }}
			</div>
			{{/if}}
		</div>
		{{/each}}
	</div>
</div>
`
			this.writeFile(basePath, 'components/mega-menu.html', megaMenuTemplate)
		}

		// Search component
		if (options.includeSearchBar) {
			const searchTemplate = `
<!-- search.html -->
<div class="search">
	<form class="search__form" action="/search" method="GET">
		<div class="search__input-wrapper">
			<input type="search" name="q" class="search__input" placeholder="Search..." aria-label="Search" autocomplete="off">
			<button type="submit" class="search__submit" aria-label="Submit search">
				<span class="search__submit-icon">🔍</span>
			</button>
		</div>
		{{#if showSuggestions}}
		<div class="search__suggestions">
			{{#each suggestions}}
			<a href="{{ url }}" class="search__suggestion">
				<span class="search__suggestion-text">{{ text }}</span>
				<span class="search__suggestion-category">{{ category }}</span>
			</a>
			{{/each}}
		</div>
		{{/if}}
	</form>
</div>
`
			this.writeFile(basePath, 'components/search.html', searchTemplate)
		}

		// Language selector component
		if (options.includeLanguageSelector) {
			const languageTemplate = `
<!-- language-selector.html -->
<div class="language-selector">
	<button class="language-selector__toggle" aria-expanded="false" aria-haspopup="true">
		<span class="language-selector__current-flag">{{ currentLanguage.flag }}</span>
		<span class="language-selector__current-name">{{ currentLanguage.name }}</span>
		<span class="language-selector__toggle-icon">▼</span>
	</button>
	<div class="language-selector__menu" role="menu">
		{{#each languages}}
		<a href="{{ url }}" class="language-selector__option{{#if active}} language-selector__option--active{{/if}}" role="menuitem" lang="{{ code }}">
			<span class="language-selector__option-flag">{{ flag }}</span>
			<span class="language-selector__option-name">{{ name }}</span>
		</a>
		{{/each}}
	</div>
</div>
`
			this.writeFile(basePath, 'components/language-selector.html', languageTemplate)
		}

		// Theme switcher component
		if (options.includeThemeSwitcher) {
			const themeTemplate = `
<!-- theme-switcher.html -->
<div class="theme-switcher">
	<button class="theme-switcher__toggle" aria-label="Toggle theme">
		<span class="theme-switcher__icon theme-switcher__icon--light">☀️</span>
			<span class="theme-switcher__icon theme-switcher__icon--dark">🌙</span>
			<span class="theme-switcher__icon theme-switcher__icon--auto">🌓</span>
		</button>
	</div>
`
			this.writeFile(basePath, 'components/theme-switcher.html', themeTemplate)
		}

		// User menu component
		if (options.includeUserMenu) {
			const userMenuTemplate = `
<!-- user-menu.html -->
<div class="user-menu">
	<button class="user-menu__toggle" aria-expanded="false" aria-haspopup="true">
		{{#if user.avatar}}
		<img src="{{ user.avatar }}" alt="{{ user.name }}" class="user-menu__avatar">
		{{else}}
		<span class="user-menu__avatar">{{ user.name | initials }}</span>
		{{/if}}
		<span class="user-menu__name">{{ user.name }}</span>
		<span class="user-menu__toggle-icon">▼</span>
	</button>
	<div class="user-menu__menu" role="menu">
		<div class="user-menu__header">
			{{#if user.avatar}}
			<img src="{{ user.avatar }}" alt="{{ user.name }}" class="user-menu__header-avatar">
			{{else}}
			<span class="user-menu__header-avatar">{{ user.name | initials }}</span>
			{{/if}}
			<div class="user-menu__header-info">
				<h4 class="user-menu__header-name">{{ user.name }}</h4>
				<p class="user-menu__header-email">{{ user.email }}</p>
			</div>
		</div>
		{{#each menuItems}}
		<a href="{{ url }}" class="user-menu__item" role="menuitem"{{#if target}} target="{{ target }}"{{/if}}{{#if rel}} rel="{{ rel }}"{{/if}}>
			{{#if icon}}
			<span class="user-menu__item-icon">{{ icon }}</span>
			{{/if}}
			<span class="user-menu__item-text">{{ label }}</span>
		</a>
		{{/each}}
	</div>
</div>
`
			this.writeFile(basePath, 'components/user-menu.html', userMenuTemplate)
		}

		// Notifications component
		if (options.includeNotifications) {
			const notificationsTemplate = `
<!-- notifications.html -->
<div class="notifications">
	<button class="notifications__toggle" aria-expanded="false" aria-haspopup="true">
		<span class="notifications__icon">🔔</span>
		{{#if notificationCount}}
		<span class="notifications__count">{{ notificationCount }}</span>
		{{/if}}
	</button>
	<div class="notifications__menu" role="menu">
		<div class="notifications__header">
			<h3 class="notifications__title">Notifications</h3>
			<button class="notifications__clear">Clear all</button>
		</div>
		<div class="notifications__list">
			{{#each notifications}}
			<div class="notifications__item{{#if unread}} notifications__item--unread{{/if}}">
				<a href="{{ url }}" class="notifications__item-link" role="menuitem">
					<div class="notifications__item-content">
						<h4 class="notifications__item-title">{{ title }}</h4>
						<p class="notifications__item-message">{{ message }}</p>
					</div>
					<div class="notifications__item-meta">
						<span class="notifications__item-time">{{ time }}</span>
						{{#if unread}}
						<span class="notifications__item-unread">New</span>
						{{/if}}
					</div>
				</a>
			</div>
			{{/each}}
		</div>
		<div class="notifications__footer">
			<a href="{{ allNotificationsUrl }}" class="notifications__view-all">View all notifications</a>
		</div>
	</div>
</div>
`
			this.writeFile(basePath, 'components/notifications.html', notificationsTemplate)
		}

		// Skip link component
		const skipLinkTemplate = `
<!-- skip-link.html -->
<a href="#main-content" class="skip-link">Skip to main content</a>
`
		this.writeFile(basePath, 'components/skip-link.html', skipLinkTemplate)
	}

	private generateAccessibilityTemplates(basePath: string, config: NavigationConfig): void {
		// ARIA labels template
		const ariaTemplate = `
<!-- aria-labels.html -->
<!-- ARIA labels are embedded directly in the HTML templates above -->
`

		this.writeFile(basePath, 'templates/aria-labels.html', ariaTemplate)

		// Keyboard navigation template
		const keyboardTemplate = `
<!-- keyboard-navigation.html -->
<div class="keyboard-navigation-help" role="dialog" aria-modal="true" aria-labelledby="keyboard-help-title">
	<div class="keyboard-navigation-help__content">
		<h2 id="keyboard-help-title">Keyboard Navigation</h2>
		<ul class="keyboard-navigation-help__list">
			<li><kbd>Tab</kbd> - Navigate through links and buttons</li>
			<li><kbd>Shift + Tab</kbd> - Navigate backwards</li>
			<li><kbd>Enter</kbd> - Activate links and buttons</li>
			<li><kbd>Space</kbd> - Activate buttons and checkboxes</li>
			<li><kbd>Escape</kbd> - Close dialogs and menus</li>
			<li><kbd>↑</kbd> - Navigate up in menus</li>
			<li><kbd>↓</kbd> - Navigate down in menus</li>
			<li><kbd>←</kbd> - Navigate left in menus</li>
			<li><kbd>→</kbd> - Navigate right in menus</li>
		</ul>
		<button class="keyboard-navigation-help__close">Close</button>
	</div>
</div>
`
		this.writeFile(basePath, 'templates/keyboard-navigation.html', keyboardTemplate)
	}

	private generateConfigFile(basePath: string, config: NavigationConfig): void {
		const configContent = {
			version: config.version,
			id: config.id,
			name: config.name,
			description: config.description,
			type: config.type,
			items: config.items,
			settings: config.settings,
			styling: config.styling,
			breakpoints: config.breakpoints,
			accessibility: config.accessibility,
			integration: config.integration
		}

		this.writeFile(basePath, 'config/navigation-template.json', JSON.stringify(configContent, null, 2))
	}

	private generateDocumentation(basePath: string, config: NavigationConfig): void {
		const documentation = `# Navigation Template Documentation

This template provides a comprehensive navigation system with the following features:

## Features

- **Multiple Navigation Types**: Header, footer, mobile, breadcrumb, and pagination navigation
- **Responsive Design**: Mobile-friendly navigation with adaptive layouts
- **Dropdown Menus**: Multi-level dropdown menu support
- **Mega Menus**: Large, multi-column menu layouts
- **Search Integration**: Built-in search functionality
- **Language Selector**: Multi-language support
- **Theme Switcher**: Light/dark mode toggle
- **User Menu**: Account management and user profile
- **Notifications**: Real-time notification system
- **Accessibility**: Full keyboard navigation and screen reader support
- **SEO Optimization**: Search engine friendly navigation structure
- **Social Integration**: Social media link support
- **Analytics Integration**: Navigation tracking and analytics
- **Custom Styling**: Extensive customization options
- **Animation Support**: Smooth transitions and effects

## Configuration

The template is configured via the \`config/navigation-template.json\` file:

### Settings
- \`responsive\`: Enable responsive design
- \`mobileMenu\`: Enable mobile menu
- \`dropdownMenus\`: Enable dropdown menus
- \`megaMenus\`: Enable mega menus
- \`searchBar\`: Enable search bar
- \`languageSelector\`: Enable language selector
- \`themeSwitcher\`: Enable theme switcher
- \`userMenu\`: Enable user menu
- \`notifications\`: Enable notifications
- \`animations\`: Enable animations
- \`sticky\`: Enable sticky navigation
- \`transparent\`: Enable transparent navigation
- \`scrollEffects\`: Enable scroll effects

### Styling
- \`theme\`: Navigation theme (light, dark, auto)
- \`position\`: Navigation position (top, bottom, left, right, fixed, static)
- \`alignment\`: Navigation alignment (left, center, right, justify)
- \`orientation\`: Navigation orientation (horizontal, vertical)
- \`colors\`: Custom color scheme
- \`spacing\**: Custom spacing settings
- \`typography\**: Custom typography settings
- \`effects\**: Custom visual effects

### Breakpoints
- \`mobile\`: Mobile breakpoint
- \`tablet\`: Tablet breakpoint
- \`desktop\`: Desktop breakpoint
- \`largeDesktop\`: Large desktop breakpoint

### Accessibility
- \`ariaLabels\`: Enable ARIA labels
- \`keyboardNavigation\`: Enable keyboard navigation
- \`screenReader\`: Enable screen reader support
- \`highContrast\`: Enable high contrast mode
- \`focusIndicators\`: Enable focus indicators
- \`skipLinks\`: Enable skip links

### Integration
- \`cms\`: Enable CMS integration
- \`analytics\`: Enable analytics integration
- \`seo\`: Enable SEO integration
- \`social\`: Enable social media integration
- \`search\`: Enable search integration
- \`userManagement\`: Enable user management integration

## Usage

1. Copy the template files to your project
2. Configure the template settings in \`config/navigation-template.json\`
3. Integrate with your navigation data source
4. Customize the templates as needed

## Template Variables

### Header Template
- \`siteName\`: Website name
- \`siteLogo\`: Website logo URL
- \`items\`: Navigation items array
- \`currentLanguage\`: Current language code
- \`languages\`: Available languages array
- \`user\`: User information object
- \`notificationCount\`: Notification count
- \`notifications\`: Notifications array

### Footer Template
- \`footerSections\`: Footer sections array
- \`legalLinks\`: Legal links array
- \`socialLinks\`: Social links array
- \`currentYear\`: Current year

### Mobile Menu Template
- \`siteName\`: Website name
- \`siteLogo\`: Website logo URL
- \`items\`: Navigation items array
- \`currentLanguage\`: Current language code
- \`languages\`: Available languages array
- \`user\`: User information object

### Breadcrumb Template
- \`breadcrumbs\`: Breadcrumb items array

### Pagination Template
- \`hasPrevious\`: Has previous page
- \`hasNext\`: Has next page
- \`previousPageUrl\`: Previous page URL
- \`nextPageUrl\`: Next page URL
- \`pages\`: Page numbers array
- \`totalPages\`: Total pages

## Navigation Item Structure

Each navigation item has the following properties:
- \`id\`: Unique identifier
- \`label\`: Display text
- \`url\`: Link URL
- \`icon\`: Icon (optional)
- \`description\`: Description (optional)
- \`order\`: Sort order
- \`visible\`: Visibility flag
- \`target\`: Link target (optional)
- \`rel\**: Link rel attributes (optional)
- \`active\`: Active state (optional)
- \`disabled\`: Disabled state (optional)
- \`children\`: Child items (optional)
- \`badge\`: Badge information (optional)
- \`meta\**: Additional metadata (optional)

## Customization

You can customize the templates by:

1. Modifying the HTML templates in the \`templates/\` directory
2. Adding custom CSS in the \`styles/\` directory
3. Adding custom JavaScript in the \`scripts/\` directory
4. Adding custom components in the \`components/\` directory
5. Modifying the configuration in \`config/navigation-template.json\`

## Integration

This template is designed to work with various content management systems and frameworks. The template uses a simple variable substitution system that can be easily integrated with your preferred templating engine.

## Support

For support and questions, please refer to the main project documentation.
`

		this.writeFile(basePath, 'README.md', documentation)
	}

	private writeFile(basePath: string, relativePath: string, content: string): void {
		const fullPath = join(basePath, relativePath)
		const dir = dirname(fullPath)

		if (!existsSync(dir)) {
			mkdirSync(dir, { recursive: true })
		}

		writeFileSync(fullPath, content.trim())
	}
}