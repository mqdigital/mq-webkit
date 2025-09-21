import { mkdirSync, writeFileSync, existsSync } from 'fs'
import { join, dirname } from 'path'
import type { TestimonialTemplateConfig, TestimonialTemplateOptions, GeneratedTestimonialTemplate } from './types.js'

export class TestimonialTemplateGenerator {
	private config: TestimonialTemplateConfig

	constructor(config?: Partial<TestimonialTemplateConfig>) {
		this.config = {
			version: '1.0.0',
			defaultSettings: {
				defaultSort: 'newest',
				defaultItemsPerPage: 12,
				enableRating: true,
				enableDate: true,
				enablePosition: true,
				enableAvatar: true,
				enableFeatured: true,
				enableVerification: true,
				enableResponse: true
			},
			layoutTemplate: {
				defaultStyle: 'grid',
				enableResponsive: true,
				enableDarkMode: true,
				enableAnimations: true,
				enableHoverEffects: true
			},
			filterTemplate: {
				enableRatingFilter: true,
				enableDateFilter: true,
				enableFeaturedFilter: true,
				enableServiceFilter: true,
				enableCompanyFilter: true,
				enableSearch: true
			},
			seoTemplate: {
				defaultTitleTemplate: 'Testimonials | %s',
				defaultDescriptionTemplate: 'Read what our clients say about our services at %s',
				enableOpenGraph: true,
				enableTwitterCards: true,
				enableStructuredData: true
			},
			sitemapTemplate: {
				enable: true,
				priorities: {
					home: 1.0,
					testimonials: 0.8,
					services: 0.7
				},
				changeFrequencies: {
					home: 'weekly',
					testimonials: 'weekly',
					services: 'monthly'
				}
			},
			customTemplates: {},
			...config
		}
	}

	async generateTemplate(projectName: string, options: TestimonialTemplateOptions = {}): Promise<GeneratedTestimonialTemplate> {
		const {
			path = './templates/testimonials',
			includeCustomTemplates = true,
			includeSEOTemplates = true,
			includeSitemapTemplate = true,
			includeRating = true,
			includeDate = true,
			includePosition = true,
			includeAvatar = true,
			includeFeatured = true,
			includeVerification = true,
			includeResponse = true,
			includeFiltering = true,
			includeSearch = true,
			includeSocialSharing = true,
			includeAnalytics = true,
			layoutStyles = ['grid', 'carousel', 'list', 'masonry'],
			config: customConfig = {}
		} = options

		// Merge custom configuration
		const finalConfig = { ...this.config, ...customConfig }

		const templatePath = join(path, projectName)
		const generatedFiles: string[] = []

		try {
			// Create template directory structure
			this.createDirectoryStructure(templatePath)

			// Generate core templates
			if (includeCustomTemplates) {
				this.generateTestimonialTemplate(templatePath, finalConfig)
				this.generateListTemplate(templatePath, finalConfig)
				this.generateHomeTemplate(templatePath, finalConfig)
			}

			// Generate layout templates
			this.generateLayoutTemplates(templatePath, finalConfig, layoutStyles)

			// Generate filter template
			if (includeFiltering) {
				this.generateFilterTemplate(templatePath, finalConfig)
			}

			// Generate search template
			if (includeSearch) {
				this.generateSearchTemplate(templatePath, finalConfig)
			}

			// Generate SEO templates
			if (includeSEOTemplates) {
				this.generateSEOTemplates(templatePath, finalConfig)
			}

			// Generate sitemap template
			if (includeSitemapTemplate) {
				this.generateSitemapTemplate(templatePath, finalConfig)
			}

			// Generate social sharing template
			if (includeSocialSharing) {
				this.generateSocialSharingTemplate(templatePath, finalConfig)
			}

			// Generate analytics template
			if (includeAnalytics) {
				this.generateAnalyticsTemplate(templatePath, finalConfig)
			}

			// Generate component templates
			this.generateComponentTemplates(templatePath, finalConfig, {
				includeRating,
				includeDate,
				includePosition,
				includeAvatar,
				includeFeatured,
				includeVerification,
				includeResponse
			})

			// Generate configuration file
			this.generateConfigFile(templatePath, finalConfig)

			// Generate documentation
			this.generateDocumentation(templatePath, finalConfig)

			return {
				success: true,
				message: `Testimonial template '${projectName}' generated successfully`,
				templatePath,
				files: generatedFiles,
				config: finalConfig
			}
		} catch (error) {
			return {
				success: false,
				message: `Failed to generate testimonial template: ${error instanceof Error ? error.message : 'Unknown error'}`,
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
			'layouts',
			'styles',
			'scripts',
			'assets',
			'data',
			'config'
		]

		directories.forEach(dir => {
			const fullPath = join(basePath, dir)
			if (!existsSync(fullPath)) {
				mkdirSync(fullPath, { recursive: true })
			}
		})
	}

	private generateTestimonialTemplate(basePath: string, config: TestimonialTemplateConfig): void {
		const template = `
<!-- testimonial.html -->
<article class="testimonial{{#if featured}} testimonial--featured{{/if}}{{#if verified}} testimonial--verified{{/if}}">
	<div class="testimonial__content">
		${config.defaultSettings.enableAvatar ? `
		{{#if avatar}}
		<img src="{{ avatar }}" alt="{{ author }}" class="testimonial__avatar">
		{{/if}}
		` : ''}

		<div class="testimonial__text">
			{{ content }}
		</div>

		${config.defaultSettings.enableResponse && response ? `
		<div class="testimonial__response">
			<h4>Response</h4>
			<p>{{ response }}</p>
		</div>
		` : ''}

		<footer class="testimonial__footer">
			<div class="testimonial__author">
				<cite class="testimonial__name">{{ author }}</cite>
				${config.defaultSettings.enablePosition && position ? `
				<span class="testimonial__position">{{ position }}</span>
				` : ''}
				${config.defaultSettings.enablePosition && company ? `
				<span class="testimonial__company">{{ company }}</span>
				` : ''}
			</div>

			${config.defaultSettings.enableDate ? `
			<div class="testimonial__date">
				<time datetime="{{ date }}">{{ date | date }}</time>
			</div>
			` : ''}

			${config.defaultSettings.enableRating ? `
			<div class="testimonial__rating">
				{{#each (range rating)}}
				<span class="testimonial__star">★</span>
				{{/each}}
				{{#each (range (subtract 5 rating))}}
				<span class="testimonial__star testimonial__star--empty">☆</span>
				{{/each}}
			</div>
			` : ''}

			${config.defaultSettings.enableFeatured && featured ? `
			<div class="testimonial__featured">
				<span class="testimonial__featured-badge">Featured</span>
			</div>
			` : ''}

			${config.defaultSettings.enableVerification && verified ? `
			<div class="testimonial__verification">
				<span class="testimonial__verified-badge">✓ Verified</span>
			</div>
			` : ''}
		</footer>
	</div>

	${config.defaultSettings.enableFeatured && featured ? `
	<div class="testimonial__background">
		{{#if backgroundImage}}
		<img src="{{ backgroundImage }}" alt="" class="testimonial__background-image">
		{{/if}}
	</div>
	` : ''}
</article>
`

		this.writeFile(basePath, 'templates/testimonial.html', template)
	}

	private generateListTemplate(basePath: string, config: TestimonialTemplateConfig): void {
		const template = `
<!-- testimonial-list.html -->
<section class="testimonial-list">
	<header class="testimonial-list__header">
		<h1>{{ title }}</h1>
		{{ description }}
	</header>

	{{ filter }}

	<div class="testimonial-list__content">
		{{ testimonials }}
	</div>

	{{ pagination }}
</section>
`

		this.writeFile(basePath, 'templates/testimonial-list.html', template)
	}

	private generateHomeTemplate(basePath: string, config: TestimonialTemplateConfig): void {
		const template = `
<!-- testimonial-home.html -->
<section class="testimonial-home">
	<header class="testimonial-home__header">
		<h1>Testimonials</h1>
		{{ description }}
	</header>

	<div class="testimonial-home__featured">
		{{ featuredTestimonials }}
	</div>

	<div class="testimonial-home__recent">
		{{ recentTestimonials }}
	</div>

	<div class="testimonial-home__stats">
		{{ testimonialStats }}
	</div>
</section>
`

		this.writeFile(basePath, 'templates/testimonial-home.html', template)
	}

	private generateLayoutTemplates(basePath: string, config: TestimonialTemplateConfig, styles: ('grid' | 'carousel' | 'list' | 'masonry')[]): void {
		styles.forEach(style => {
			switch (style) {
				case 'grid':
					this.generateGridLayout(basePath, config)
					break
				case 'carousel':
					this.generateCarouselLayout(basePath, config)
					break
				case 'list':
					this.generateListLayout(basePath, config)
					break
				case 'masonry':
					this.generateMasonryLayout(basePath, config)
					break
			}
		})
	}

	private generateGridLayout(basePath: string, config: TestimonialTemplateConfig): void {
		const template = `
<!-- testimonial-grid.html -->
<div class="testimonial-grid{{#if config.layoutTemplate.enableResponsive}} testimonial-grid--responsive{{/if}}">
	{{#each testimonials}}
	<div class="testimonial-grid__item">
		{{> testimonial this}}
	</div>
	{{/each}}
</div>
`

		this.writeFile(basePath, 'layouts/testimonial-grid.html', template)
	}

	private generateCarouselLayout(basePath: string, config: TestimonialTemplateConfig): void {
		const template = `
<!-- testimonial-carousel.html -->
<div class="testimonial-carousel{{#if config.layoutTemplate.enableResponsive}} testimonial-carousel--responsive{{/if}}">
	<div class="testimonial-carousel__track">
		{{#each testimonials}}
		<div class="testimonial-carousel__slide">
			{{> testimonial this}}
		</div>
		{{/each}}
	</div>

	<div class="testimonial-carousel__controls">
		<button class="testimonial-carousel__prev" aria-label="Previous">←</button>
		<button class="testimonial-carousel__next" aria-label="Next">→</button>
	</div>

	<div class="testimonial-carousel__dots">
		{{#each testimonials}}
		<button class="testimonial-carousel__dot{{#if @first}} testimonial-carousel__dot--active{{/if}}"
				aria-label="Slide {{@index}}"></button>
		{{/each}}
	</div>
</div>
`

		this.writeFile(basePath, 'layouts/testimonial-carousel.html', template)
	}

	private generateListLayout(basePath: string, config: TestimonialTemplateConfig): void {
		const template = `
<!-- testimonial-list-layout.html -->
<div class="testimonial-list-layout{{#if config.layoutTemplate.enableResponsive}} testimonial-list-layout--responsive{{/if}}">
	{{#each testimonials}}
	<div class="testimonial-list-layout__item">
		{{> testimonial this}}
	</div>
	{{/each}}
</div>
`

		this.writeFile(basePath, 'layouts/testimonial-list-layout.html', template)
	}

	private generateMasonryLayout(basePath: string, config: TestimonialTemplateConfig): void {
		const template = `
<!-- testimonial-masonry.html -->
<div class="testimonial-masonry{{#if config.layoutTemplate.enableResponsive}} testimonial-masonry--responsive{{/if}}">
	{{#each testimonials}}
	<div class="testimonial-masonry__item">
		{{> testimonial this}}
	</div>
	{{/each}}
</div>
`

		this.writeFile(basePath, 'layouts/testimonial-masonry.html', template)
	}

	private generateFilterTemplate(basePath: string, config: TestimonialTemplateConfig): void {
		const template = `
<!-- testimonial-filter.html -->
<div class="testimonial-filter">
	<form class="testimonial-filter__form">
		${config.filterTemplate.enableRatingFilter ? `
		<div class="testimonial-filter__rating">
			<label for="filter-rating">Minimum Rating</label>
			<select id="filter-rating" name="rating">
				<option value="">All Ratings</option>
				<option value="5">5 Stars</option>
				<option value="4">4+ Stars</option>
				<option value="3">3+ Stars</option>
				<option value="2">2+ Stars</option>
				<option value="1">1+ Star</option>
			</select>
		</div>
		` : ''}

		${config.filterTemplate.enableDateFilter ? `
		<div class="testimonial-filter__date">
			<label for="filter-date">Date Range</label>
			<input type="date" id="filter-date-start" name="dateStart">
			<input type="date" id="filter-date-end" name="dateEnd">
		</div>
		` : ''}

		${config.filterTemplate.enableFeaturedFilter ? `
		<div class="testimonial-filter__featured">
			<label>
				<input type="checkbox" name="featured" value="true">
				Featured Only
			</label>
		</div>
		` : ''}

		${config.filterTemplate.enableServiceFilter ? `
		<div class="testimonial-filter__service">
			<label for="filter-service">Service</label>
			<select id="filter-service" name="service">
				<option value="">All Services</option>
				{{#each services}}
				<option value="{{ id }}">{{ name }}</option>
				{{/each}}
			</select>
		</div>
		` : ''}

		${config.filterTemplate.enableCompanyFilter ? `
		<div class="testimonial-filter__company">
			<label for="filter-company">Company</label>
			<input type="text" id="filter-company" name="company" placeholder="Search by company...">
		</div>
		` : ''}

		<div class="testimonial-filter__sort">
			<label for="filter-sort">Sort By</label>
			<select id="filter-sort" name="sort">
				<option value="newest">Newest First</option>
				<option value="oldest">Oldest First</option>
				<option value="rating">Highest Rated</option>
				<option value="random">Random</option>
			</select>
		</div>

		<button type="submit">Apply Filters</button>
		<button type="reset">Clear Filters</button>
	</form>
</div>
`

		this.writeFile(basePath, 'templates/testimonial-filter.html', template)
	}

	private generateSearchTemplate(basePath: string, config: TestimonialTemplateConfig): void {
		const template = `
<!-- testimonial-search.html -->
<div class="testimonial-search">
	<form class="testimonial-search__form">
		<input type="search" name="q" placeholder="Search testimonials..." value="{{ query }}">
		<button type="submit">Search</button>
	</form>

	{{#if results}}
	<div class="testimonial-search__results">
		<h2>Search Results ({{ resultCount }})</h2>
		{{ results }}
	</div>
	{{/if}}

	{{#if noResults}}
	<div class="testimonial-search__no-results">
		<p>No results found for "{{ query }}"</p>
	</div>
	{{/if}}
</div>
`

		this.writeFile(basePath, 'templates/testimonial-search.html', template)
	}

	private generateSEOTemplates(basePath: string, config: TestimonialTemplateConfig): void {
		const seoTemplate = `
<!-- seo-meta.html -->
<meta name="description" content="{{ description }}">
<meta name="keywords" content="{{ keywords }}">
<meta name="author" content="{{ author }}">

${config.seoTemplate.enableOpenGraph ? `
<meta property="og:title" content="{{ ogTitle }}">
<meta property="og:description" content="{{ ogDescription }}">
<meta property="og:image" content="{{ ogImage }}">
<meta property="og:url" content="{{ ogUrl }}">
<meta property="og:type" content="website">
` : ''}

${config.seoTemplate.enableTwitterCards ? `
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{{ twitterTitle }}">
<meta name="twitter:description" content="{{ twitterDescription }}">
<meta name="twitter:image" content="{{ twitterImage }}">
` : ''}

${config.seoTemplate.enableStructuredData ? `
<script type="application/ld+json">
{
	"@context": "https://schema.org",
	"@type": "Review",
	"author": {
		"@type": "Person",
		"name": "{{ author }}"
	},
	"datePublished": "{{ date }}",
	"reviewRating": {
		"@type": "Rating",
		"ratingValue": "{{ rating }}",
		"bestRating": "5"
	},
	"itemReviewed": {
		"@type": "Service",
		"name": "{{ service }}"
	},
	"reviewBody": "{{ content }}"
}
</script>
` : ''}
`

		this.writeFile(basePath, 'templates/seo-meta.html', seoTemplate)
	}

	private generateSitemapTemplate(basePath: string, config: TestimonialTemplateConfig): void {
		const sitemapTemplate = `
<!-- sitemap.xml -->
<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
	<url>
		<loc>{{ siteUrl }}</loc>
		<lastmod>{{ lastMod }}</lastmod>
		<changefreq>${config.sitemapTemplate.changeFrequencies.home}</changefreq>
		<priority>${config.sitemapTemplate.priorities.home}</priority>
	</url>

	{{#each testimonials}}
	<url>
		<loc>{{ url }}</loc>
		<lastmod>{{ lastMod }}</lastmod>
		<changefreq>${config.sitemapTemplate.changeFrequencies.testimonials}</changefreq>
		<priority>${config.sitemapTemplate.priorities.testimonials}</priority>
	</url>
	{{/each}}

	{{#each services}}
	<url>
		<loc>{{ url }}</loc>
		<lastmod>{{ lastMod }}</lastmod>
		<changefreq>${config.sitemapTemplate.changeFrequencies.services}</changefreq>
		<priority>${config.sitemapTemplate.priorities.services}</priority>
	</url>
	{{/each}}
</urlset>
`

		this.writeFile(basePath, 'templates/sitemap.xml', sitemapTemplate)
	}

	private generateSocialSharingTemplate(basePath: string, config: TestimonialTemplateConfig): void {
		const socialTemplate = `
<!-- social-sharing.html -->
<div class="social-sharing">
	<h3>Share this testimonial</h3>
	<div class="social-sharing__links">
		<a href="https://twitter.com/intent/tweet?text={{ author }}: {{ excerpt }}&url={{ url }}" target="_blank" rel="noopener">
			Twitter
		</a>
		<a href="https://www.facebook.com/sharer/sharer.php?u={{ url }}" target="_blank" rel="noopener">
			Facebook
		</a>
		<a href="https://www.linkedin.com/sharing/share-offsite/?url={{ url }}" target="_blank" rel="noopener">
			LinkedIn
		</a>
	</div>
</div>
`

		this.writeFile(basePath, 'templates/social-sharing.html', socialTemplate)
	}

	private generateAnalyticsTemplate(basePath: string, config: TestimonialTemplateConfig): void {
		const analyticsTemplate = `
<!-- analytics.html -->
<script>
	// Google Analytics
	window.dataLayer = window.dataLayer || [];
	function gtag(){dataLayer.push(arguments);}
	gtag('js', new Date());
	gtag('config', '{{ googleAnalyticsId }}');
</script>

<script async src="https://www.googletagmanager.com/gtag/js?id={{ googleAnalyticsId }}"></script>

<!-- Plausible Analytics -->
<script defer data-domain="{{ plausibleDomain }}" src="https://plausible.io/js/plausible.js"></script>
`

		this.writeFile(basePath, 'templates/analytics.html', analyticsTemplate)
	}

	private generateComponentTemplates(basePath: string, config: TestimonialTemplateConfig, options: {
		includeRating: boolean
		includeDate: boolean
		includePosition: boolean
		includeAvatar: boolean
		includeFeatured: boolean
		includeVerification: boolean
		includeResponse: boolean
	}): void {
		// Rating component
		if (options.includeRating) {
			const ratingTemplate = `
<!-- rating.html -->
<div class="rating">
	{{#each (range rating)}}
	<span class="rating__star">★</span>
	{{/each}}
	{{#each (range (subtract 5 rating))}}
	<span class="rating__star rating__star--empty">☆</span>
	{{/each}}
</div>
`
			this.writeFile(basePath, 'components/rating.html', ratingTemplate)
		}

		// Avatar component
		if (options.includeAvatar) {
			const avatarTemplate = `
<!-- avatar.html -->
<div class="avatar">
	{{#if avatar}}
	<img src="{{ avatar }}" alt="{{ author }}" class="avatar__image">
	{{else}}
	<div class="avatar__placeholder">{{ author | initials }}</div>
	{{/if}}
</div>
`
			this.writeFile(basePath, 'components/avatar.html', avatarTemplate)
		}

		// Verification badge component
		if (options.includeVerification) {
			const verificationTemplate = `
<!-- verification-badge.html -->
<span class="verification-badge{{#if verified}} verification-badge--verified{{/if}}">
	{{#if verified}}
	✓ Verified
	{{else}}
	Unverified
	{{/if}}
</span>
`
			this.writeFile(basePath, 'components/verification-badge.html', verificationTemplate)
		}

		// Featured badge component
		if (options.includeFeatured) {
			const featuredTemplate = `
<!-- featured-badge.html -->
<span class="featured-badge{{#if featured}} featured-badge--featured{{/if}}">
	{{#if featured}}
	⭐ Featured
	{{/if}}
</span>
`
			this.writeFile(basePath, 'components/featured-badge.html', featuredTemplate)
		}

		// Response component
		if (options.includeResponse) {
			const responseTemplate = `
<!-- response.html -->
<div class="response">
	<h4>Response</h4>
	<p>{{ response }}</p>
	<div class="response__meta">
		<span class="response__date">{{ responseDate | date }}</span>
		<span class="response__author">{{ responseAuthor }}</span>
	</div>
</div>
`
			this.writeFile(basePath, 'components/response.html', responseTemplate)
		}

		// Stats component
		const statsTemplate = `
<!-- testimonial-stats.html -->
<div class="testimonial-stats">
	<div class="testimonial-stats__item">
		<span class="testimonial-stats__value">{{ totalTestimonials }}</span>
		<span class="testimonial-stats__label">Total Testimonials</span>
	</div>
	<div class="testimonial-stats__item">
		<span class="testimonial-stats__value">{{ averageRating }}</span>
		<span class="testimonial-stats__label">Average Rating</span>
	</div>
	<div class="testimonial-stats__item">
		<span class="testimonial-stats__value">{{ featuredCount }}</span>
		<span class="testimonial-stats__label">Featured</span>
	</div>
	<div class="testimonial-stats__item">
		<span class="testimonial-stats__value">{{ verifiedCount }}</span>
		<span class="testimonial-stats__label">Verified</span>
	</div>
</div>
`
		this.writeFile(basePath, 'components/testimonial-stats.html', statsTemplate)

		// Pagination component
		const paginationTemplate = `
<!-- pagination.html -->
<nav class="pagination" aria-label="Pagination">
	{{#if hasPrevious}}
	<a href="{{ previousPageUrl }}" class="pagination__prev">Previous</a>
	{{/if}}

	<div class="pagination__pages">
		{{#each pages}}
		<a href="{{ url }}" class="pagination__page{{#if active }} pagination__page--active{{/if}}">{{ number }}</a>
		{{/each}}
	</div>

	{{#if hasNext}}
	<a href="{{ nextPageUrl }}" class="pagination__next">Next</a>
	{{/if}}
</nav>
`
		this.writeFile(basePath, 'components/pagination.html', paginationTemplate)
	}

	private generateConfigFile(basePath: string, config: TestimonialTemplateConfig): void {
		const configContent = {
			version: config.version,
			defaultSettings: config.defaultSettings,
			layoutTemplate: config.layoutTemplate,
			filterTemplate: config.filterTemplate,
			seoTemplate: config.seoTemplate,
			sitemapTemplate: config.sitemapTemplate,
			customTemplates: config.customTemplates
		}

		this.writeFile(basePath, 'config/testimonial-template.json', JSON.stringify(configContent, null, 2))
	}

	private generateDocumentation(basePath: string, config: TestimonialTemplateConfig): void {
		const documentation = `# Testimonial Template Documentation

This template provides a comprehensive testimonial management system with the following features:

## Features

- **Testimonial Management**: Full CRUD operations for testimonials
- **Multiple Layouts**: Grid, carousel, list, and masonry layouts
- **Rating System**: 5-star rating system
- **Verification System**: Verified testimonial badges
- **Featured Content**: Highlight featured testimonials
- **Responses**: Business responses to testimonials
- **Avatars**: Customer avatar support
- **SEO**: Optimized for search engines
- **Sitemap**: XML sitemap for search engines
- **Search**: Full-text search functionality
- **Filtering**: Filter testimonials by various criteria
- **Social Sharing**: Easy social media sharing
- **Analytics**: Integration with analytics services
- **Responsive Design**: Mobile-friendly layouts
- **Dark Mode**: Support for dark theme
- **Animations**: Smooth animations and transitions

## Configuration

The template is configured via the \`config/testimonial-template.json\` file:

### Default Settings
- \`defaultSort\`: Default sort order (newest, oldest, rating, random)
- \`defaultItemsPerPage\**: Default items per page
- \`enableRating\**: Enable star rating display
- \`enableDate\**: Enable date display
- \`enablePosition\**: Enable position/company display
- \`enableAvatar\**: Enable avatar display
- \`enableFeatured\**: Enable featured highlighting
- \`enableVerification\**: Enable verification badge
- \`enableResponse\**: Enable response display

### Layout Template
- \`defaultStyle\**: Default layout style (grid, carousel, list, masonry)
- \`enableResponsive\**: Enable responsive layouts
- \`enableDarkMode\**: Enable dark mode support
- \`enableAnimations\**: Enable animations
- \`enableHoverEffects\**: Enable hover effects

### Filter Template
- \`enableRatingFilter\**: Enable rating filtering
- \`enableDateFilter\**: Enable date filtering
- \`enableFeaturedFilter\**: Enable featured filtering
- \`enableServiceFilter\**: Enable service filtering
- \`enableCompanyFilter\**: Enable company filtering
- \`enableSearch\**: Enable search functionality

### SEO Template
- \`defaultTitleTemplate\`: Default meta title template
- \`defaultDescriptionTemplate\**: Default meta description template
- \`enableOpenGraph\`: Enable Open Graph tags
- \`enableTwitterCards\**: Enable Twitter Card tags
- \`enableStructuredData\**: Enable structured data

### Sitemap Template
- \`enable\**: Enable/disable sitemap
- \`priorities\**: Priority levels for different content types
- \`changeFrequencies\**: Change frequencies for different content types

## Usage

1. Copy the template files to your project
2. Configure the template settings in \`config/testimonial-template.json\`
3. Integrate with your testimonial data source
4. Customize the templates as needed

## Template Variables

### Testimonial Template
- \`author\`: Customer name
- \`content\**: Testimonial content
- \`rating\**: Star rating (1-5)
- \`date\**: Testimonial date
- \`position\**: Customer position
- \`company\**: Customer company
- \`avatar\**: Customer avatar URL
- \`featured\**: Is testimonial featured
- \`verified\**: Is testimonial verified
- \`response\**: Business response
- \`responseDate\**: Response date
- \`responseAuthor\**: Response author
- \`service\**: Service reviewed

### List Template
- \`title\**: List title
- \`description\**: List description
- \`testimonials\**: List of testimonials
- \`filter\**: Filter controls
- \`pagination\**: Pagination controls

### Home Template
- \`title\**: Home page title
- \`description\**: Home page description
- \`featuredTestimonials\**: Featured testimonials
- \`recentTestimonials\**: Recent testimonials
- \`testimonialStats\**: Testimonial statistics

## Layout Types

### Grid Layout
- Displays testimonials in a responsive grid
- Best for showing many testimonials at once
- Responsive and mobile-friendly

### Carousel Layout
- Displays testimonials in a rotating carousel
- Best for highlighting individual testimonials
- Includes navigation controls

### List Layout
- Displays testimonials in a vertical list
- Best for detailed testimonial display
- Good for mobile view

### Masonry Layout
- Displays testimonials in a Pinterest-style masonry grid
- Best for testimonials of varying lengths
- Visually interesting layout

## Customization

You can customize the templates by:

1. Modifying the HTML templates in the \`templates/\` directory
2. Adding custom CSS in the \`styles/\` directory
3. Adding custom JavaScript in the \`scripts/\` directory
4. Adding custom components in the \`components/\` directory
5. Modifying the configuration in \`config/testimonial-template.json\`

## Integration

This template is designed to work with various content management systems and static site generators. The template uses a simple variable substitution system that can be easily integrated with your preferred templating engine.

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