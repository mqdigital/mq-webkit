import { mkdirSync, writeFileSync, existsSync } from 'fs'
import { join, dirname } from 'path'
import type { CaseStudyTemplateConfig, CaseStudyTemplateOptions, GeneratedCaseStudyTemplate } from './types.js'

export class CaseStudyTemplateGenerator {
	private config: CaseStudyTemplateConfig

	constructor(config?: Partial<CaseStudyTemplateConfig>) {
		this.config = {
			version: '1.0.0',
			defaultClient: 'Anonymous Client',
			caseStudyTemplate: {
				defaultStatus: 'draft',
				enableChallengeSolution: true,
				enableResults: true,
				enableTestimonials: true,
				enableMetrics: true,
				enableTimeline: true,
				enableTechnologies: true,
				enableImageGallery: true,
				defaultExcerptLength: 200,
				defaultImageDimensions: {
					width: 1200,
					height: 630
				}
			},
			categoryTemplate: {
				enableDescriptions: true,
				enableImages: true,
				enableCaseStudyCount: true
			},
			industryTemplate: {
				enableDescriptions: true,
				enableImages: true,
				enableCaseStudyCount: true
			},
			filterTemplate: {
				enableCategoryFilter: true,
				enableIndustryFilter: true,
				enableTechnologyFilter: true,
				enableDateFilter: true,
				enableClientFilter: true
			},
			seoTemplate: {
				defaultTitleTemplate: '%s | %s Case Study',
				defaultDescriptionTemplate: '%s - Read our case study with %s',
				enableOpenGraph: true,
				enableTwitterCards: true,
				enableStructuredData: true
			},
			sitemapTemplate: {
				enable: true,
				priorities: {
					home: 1.0,
					caseStudies: 0.8,
					categories: 0.7,
					industries: 0.6
				},
				changeFrequencies: {
					home: 'weekly',
					caseStudies: 'monthly',
					categories: 'monthly',
					industries: 'monthly'
				}
			},
			customTemplates: {},
			...config
		}
	}

	async generateTemplate(projectName: string, options: CaseStudyTemplateOptions = {}): Promise<GeneratedCaseStudyTemplate> {
		const {
			path = './templates/case-studies',
			includeCustomTemplates = true,
			includeSEOTemplates = true,
			includeSitemapTemplate = true,
			includeChallengeSolution = true,
			includeResults = true,
			includeTestimonials = true,
			includeMetrics = true,
			includeTimeline = true,
			includeTechnologies = true,
			includeImageGallery = true,
			includeCategories = true,
			includeIndustries = true,
			includeFiltering = true,
			includeSearch = true,
			includeSocialSharing = true,
			includeAnalytics = true,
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
				this.generateCaseStudyTemplate(templatePath, finalConfig)
				this.generateListTemplate(templatePath, finalConfig)
				this.generateHomeTemplate(templatePath, finalConfig)
			}

			// Generate category template
			if (includeCategories) {
				this.generateCategoryTemplate(templatePath, finalConfig)
			}

			// Generate industry template
			if (includeIndustries) {
				this.generateIndustryTemplate(templatePath, finalConfig)
			}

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
				includeChallengeSolution,
				includeResults,
				includeTestimonials,
				includeMetrics,
				includeTimeline,
				includeTechnologies,
				includeImageGallery
			})

			// Generate configuration file
			this.generateConfigFile(templatePath, finalConfig)

			// Generate documentation
			this.generateDocumentation(templatePath, finalConfig)

			return {
				success: true,
				message: `Case study template '${projectName}' generated successfully`,
				templatePath,
				files: generatedFiles,
				config: finalConfig
			}
		} catch (error) {
			return {
				success: false,
				message: `Failed to generate case study template: ${error instanceof Error ? error.message : 'Unknown error'}`,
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

	private generateCaseStudyTemplate(basePath: string, config: CaseStudyTemplateConfig): void {
		const template = `
<!-- case-study.html -->
<article class="case-study">
	<header class="case-study__header">
		<h1 class="case-study__title">{{ title }}</h1>
		<div class="case-study__meta">
			<span class="case-study__client">{{ client }}</span>
			<span class="case-study__industry">{{ industry }}</span>
			<span class="case-study__date">{{ publishedAt | date }}</span>
			{{#if duration}}
			<span class="case-study__duration">{{ duration }}</span>
			{{/if}}
		</div>
	</header>

	${config.caseStudyTemplate.enableImageGallery ? `
	<div class="case-study__gallery">
		{{#each images}}
		<img src="{{ url }}" alt="{{ alt }}" class="case-study__image">
		{{/each}}
	</div>
	` : ''}

	<div class="case-study__content">
		<div class="case-study__overview">
			{{ overview }}
		</div>

		${config.caseStudyTemplate.enableChallengeSolution ? `
		<section class="case-study__challenge">
			<h2>The Challenge</h2>
			{{ challenge }}
		</section>

		<section class="case-study__solution">
			<h2>Our Solution</h2>
			{{ solution }}
		</section>
		` : ''}

		${config.caseStudyTemplate.enableTimeline ? `
		<section class="case-study__timeline">
			<h2>Project Timeline</h2>
			<div class="timeline">
				{{#each timeline}}
				<div class="timeline__item">
					<div class="timeline__date">{{ date }}</div>
					<div class="timeline__content">
						<h3>{{ title }}</h3>
						{{ description }}
					</div>
				</div>
				{{/each}}
			</div>
		</section>
		` : ''}

		${config.caseStudyTemplate.enableResults ? `
		<section class="case-study__results">
			<h2>Results</h2>
			{{ results }}
		</section>
		` : ''}

		${config.caseStudyTemplate.enableMetrics ? `
		<section class="case-study__metrics">
			<h2>Key Metrics</h2>
			<div class="metrics-grid">
				{{#each metrics}}
				<div class="metric">
					<div class="metric__value">{{ value }}</div>
					<div class="metric__label">{{ label }}</div>
				</div>
				{{/each}}
			</div>
		</section>
		` : ''}

		${config.caseStudyTemplate.enableTechnologies ? `
		<section class="case-study__technologies">
			<h2>Technologies Used</h2>
			<div class="tech-stack">
				{{#each technologies}}
				<span class="tech-tag">{{ this }}</span>
				{{/each}}
			</div>
		</section>
		` : ''}

		${config.caseStudyTemplate.enableTestimonials ? `
		<section class="case-study__testimonials">
			<h2>Client Testimonials</h2>
			{{#each testimonials}}
			<blockquote class="testimonial">
				<p class="testimonial__content">{{ content }}</p>
				<footer class="testimonial__footer">
					<cite class="testimonial__author">{{ author }}</cite>
					{{#if position}}
					<span class="testimonial__position">{{ position }}</span>
					{{/if}}
				</footer>
			</blockquote>
			{{/each}}
		</section>
		` : ''}
	</div>

	<footer class="case-study__footer">
		<div class="case-study__categories">
			{{ categories }}
		</div>
		<div class="case-study__tags">
			{{ tags }}
		</div>
		{{ socialSharing }}
	</footer>
</article>
`

		this.writeFile(basePath, 'templates/case-study.html', template)
	}

	private generateListTemplate(basePath: string, config: CaseStudyTemplateConfig): void {
		const template = `
<!-- case-study-list.html -->
<section class="case-study-list">
	<header class="case-study-list__header">
		<h1>{{ title }}</h1>
		{{ description }}
	</header>

	{{ filter }}

	<div class="case-study-list__content">
		{{ caseStudies }}
	</div>

	{{ pagination }}
</section>
`

		this.writeFile(basePath, 'templates/case-study-list.html', template)
	}

	private generateHomeTemplate(basePath: string, config: CaseStudyTemplateConfig): void {
		const template = `
<!-- case-study-home.html -->
<section class="case-study-home">
	<header class="case-study-home__header">
		<h1>Case Studies</h1>
		{{ description }}
	</header>

	<div class="case-study-home__featured">
		{{ featuredCaseStudies }}
	</div>

	<div class="case-study-home__recent">
		{{ recentCaseStudies }}
	</div>

	<div class="case-study-home__industries">
		{{ industries }}
	</div>

	<div class="case-study-home__categories">
		{{ categories }}
	</div>
</section>
`

		this.writeFile(basePath, 'templates/case-study-home.html', template)
	}

	private generateCategoryTemplate(basePath: string, config: CaseStudyTemplateConfig): void {
		const template = `
<!-- case-study-category.html -->
<section class="case-study-category">
	<header class="case-study-category__header">
		<h1>{{ category.name }}</h1>
		${config.categoryTemplate.enableDescriptions ? '<p class="case-study-category__description">{{ category.description }}</p>' : ''}
		${config.categoryTemplate.enableImages ? '<img class="case-study-category__image" src="{{ category.image }}" alt="{{ category.name }}">' : ''}
		${config.categoryTemplate.enableCaseStudyCount ? '<span class="case-study-category__count">{{ category.caseStudyCount }} case studies</span>' : ''}
	</header>

	<div class="case-study-category__content">
		{{ caseStudies }}
	</div>

	{{ pagination }}
</section>
`

		this.writeFile(basePath, 'templates/case-study-category.html', template)
	}

	private generateIndustryTemplate(basePath: string, config: CaseStudyTemplateConfig): void {
		const template = `
<!-- case-study-industry.html -->
<section class="case-study-industry">
	<header class="case-study-industry__header">
		<h1>{{ industry.name }}</h1>
		${config.industryTemplate.enableDescriptions ? '<p class="case-study-industry__description">{{ industry.description }}</p>' : ''}
		${config.industryTemplate.enableImages ? '<img class="case-study-industry__image" src="{{ industry.image }}" alt="{{ industry.name }}">' : ''}
		${config.industryTemplate.enableCaseStudyCount ? '<span class="case-study-industry__count">{{ industry.caseStudyCount }} case studies</span>' : ''}
	</header>

	<div class="case-study-industry__content">
		{{ caseStudies }}
	</div>

	{{ pagination }}
</section>
`

		this.writeFile(basePath, 'templates/case-study-industry.html', template)
	}

	private generateFilterTemplate(basePath: string, config: CaseStudyTemplateConfig): void {
		const template = `
<!-- case-study-filter.html -->
<div class="case-study-filter">
	<form class="case-study-filter__form">
		${config.filterTemplate.enableCategoryFilter ? `
		<div class="case-study-filter__category">
			<label for="filter-category">Category</label>
			<select id="filter-category" name="category">
				<option value="">All Categories</option>
				{{#each categories}}
				<option value="{{ id }}">{{ name }}</option>
				{{/each}}
			</select>
		</div>
		` : ''}

		${config.filterTemplate.enableIndustryFilter ? `
		<div class="case-study-filter__industry">
			<label for="filter-industry">Industry</label>
			<select id="filter-industry" name="industry">
				<option value="">All Industries</option>
				{{#each industries}}
				<option value="{{ id }}">{{ name }}</option>
				{{/each}}
			</select>
		</div>
		` : ''}

		${config.filterTemplate.enableTechnologyFilter ? `
		<div class="case-study-filter__technology">
			<label for="filter-technology">Technology</label>
			<select id="filter-technology" name="technology">
				<option value="">All Technologies</option>
				{{#each technologies}}
				<option value="{{ id }}">{{ name }}</option>
				{{/each}}
			</select>
		</div>
		` : ''}

		${config.filterTemplate.enableDateFilter ? `
		<div class="case-study-filter__date">
			<label for="filter-date">Date Range</label>
			<input type="date" id="filter-date-start" name="dateStart">
			<input type="date" id="filter-date-end" name="dateEnd">
		</div>
		` : ''}

		${config.filterTemplate.enableClientFilter ? `
		<div class="case-study-filter__client">
			<label for="filter-client">Client</label>
			<input type="text" id="filter-client" name="client" placeholder="Search by client...">
		</div>
		` : ''}

		<button type="submit">Apply Filters</button>
		<button type="reset">Clear Filters</button>
	</form>
</div>
`

		this.writeFile(basePath, 'templates/case-study-filter.html', template)
	}

	private generateSearchTemplate(basePath: string, config: CaseStudyTemplateConfig): void {
		const template = `
<!-- case-study-search.html -->
<div class="case-study-search">
	<form class="case-study-search__form">
		<input type="search" name="q" placeholder="Search case studies..." value="{{ query }}">
		<button type="submit">Search</button>
	</form>

	{{#if results}}
	<div class="case-study-search__results">
		<h2>Search Results ({{ resultCount }})</h2>
		{{ results }}
	</div>
	{{/if}}

	{{#if noResults}}
	<div class="case-study-search__no-results">
		<p>No results found for "{{ query }}"</p>
	</div>
	{{/if}}
</div>
`

		this.writeFile(basePath, 'templates/case-study-search.html', template)
	}

	private generateSEOTemplates(basePath: string, config: CaseStudyTemplateConfig): void {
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
<meta property="og:type" content="article">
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
	"@type": "CreativeWork",
	"headline": "{{ title }}",
	"author": {
		"@type": "Organization",
		"name": "{{ organization }}"
	},
	"datePublished": "{{ publishedAt }}",
	"dateModified": "{{ updatedAt }}",
	"image": "{{ featuredImage }}",
	"description": "{{ description }}",
	"client": "{{ client }}",
	"industry": "{{ industry }}"
}
</script>
` : ''}
`

		this.writeFile(basePath, 'templates/seo-meta.html', seoTemplate)
	}

	private generateSitemapTemplate(basePath: string, config: CaseStudyTemplateConfig): void {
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

	{{#each caseStudies}}
	<url>
		<loc>{{ url }}</loc>
		<lastmod>{{ lastMod }}</lastmod>
		<changefreq>${config.sitemapTemplate.changeFrequencies.caseStudies}</changefreq>
		<priority>${config.sitemapTemplate.priorities.caseStudies}</priority>
	</url>
	{{/each}}

	{{#each categories}}
	<url>
		<loc>{{ url }}</loc>
		<lastmod>{{ lastMod }}</lastmod>
		<changefreq>${config.sitemapTemplate.changeFrequencies.categories}</changefreq>
		<priority>${config.sitemapTemplate.priorities.categories}</priority>
	</url>
	{{/each}}

	{{#each industries}}
	<url>
		<loc>{{ url }}</loc>
		<lastmod>{{ lastMod }}</lastmod>
		<changefreq>${config.sitemapTemplate.changeFrequencies.industries}</changefreq>
		<priority>${config.sitemapTemplate.priorities.industries}</priority>
	</url>
	{{/each}}
</urlset>
`

		this.writeFile(basePath, 'templates/sitemap.xml', sitemapTemplate)
	}

	private generateSocialSharingTemplate(basePath: string, config: CaseStudyTemplateConfig): void {
		const socialTemplate = `
<!-- social-sharing.html -->
<div class="social-sharing">
	<h3>Share this case study</h3>
	<div class="social-sharing__links">
		<a href="https://twitter.com/intent/tweet?text={{ title }}&url={{ url }}" target="_blank" rel="noopener">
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

	private generateAnalyticsTemplate(basePath: string, config: CaseStudyTemplateConfig): void {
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

	private generateComponentTemplates(basePath: string, config: CaseStudyTemplateConfig, options: {
		includeChallengeSolution: boolean
		includeResults: boolean
		includeTestimonials: boolean
		includeMetrics: boolean
		includeTimeline: boolean
		includeTechnologies: boolean
		includeImageGallery: boolean
	}): void {
		// Challenge/Solution component
		if (options.includeChallengeSolution) {
			const challengeSolutionTemplate = `
<!-- challenge-solution.html -->
<section class="challenge-solution">
	<div class="challenge-solution__challenge">
		<h2>The Challenge</h2>
		{{ challenge }}
	</div>
	<div class="challenge-solution__solution">
		<h2>Our Solution</h2>
		{{ solution }}
	</div>
</section>
`
			this.writeFile(basePath, 'components/challenge-solution.html', challengeSolutionTemplate)
		}

		// Results component
		if (options.includeResults) {
			const resultsTemplate = `
<!-- results.html -->
<section class="results">
	<h2>Results</h2>
	{{ results }}
</section>
`
			this.writeFile(basePath, 'components/results.html', resultsTemplate)
		}

		// Testimonials component
		if (options.includeTestimonials) {
			const testimonialsTemplate = `
<!-- testimonials.html -->
<section class="testimonials">
	<h2>Client Testimonials</h2>
	<div class="testimonials__grid">
		{{#each testimonials}}
		<blockquote class="testimonial">
			<p class="testimonial__content">{{ content }}</p>
			<footer class="testimonial__footer">
				<cite class="testimonial__author">{{ author }}</cite>
				{{#if position}}
				<span class="testimonial__position">{{ position }}</span>
				{{/if}}
			</footer>
		</blockquote>
		{{/each}}
	</div>
</section>
`
			this.writeFile(basePath, 'components/testimonials.html', testimonialsTemplate)
		}

		// Metrics component
		if (options.includeMetrics) {
			const metricsTemplate = `
<!-- metrics.html -->
<section class="metrics">
	<h2>Key Metrics</h2>
	<div class="metrics-grid">
		{{#each metrics}}
		<div class="metric">
			<div class="metric__value">{{ value }}</div>
			<div class="metric__label">{{ label }}</div>
		</div>
		{{/each}}
	</div>
</section>
`
			this.writeFile(basePath, 'components/metrics.html', metricsTemplate)
		}

		// Timeline component
		if (options.includeTimeline) {
			const timelineTemplate = `
<!-- timeline.html -->
<section class="timeline">
	<h2>Project Timeline</h2>
	<div class="timeline__items">
		{{#each timeline}}
		<div class="timeline__item">
			<div class="timeline__date">{{ date }}</div>
			<div class="timeline__content">
				<h3>{{ title }}</h3>
				{{ description }}
			</div>
		</div>
		{{/each}}
	</div>
</section>
`
			this.writeFile(basePath, 'components/timeline.html', timelineTemplate)
		}

		// Technologies component
		if (options.includeTechnologies) {
			const technologiesTemplate = `
<!-- technologies.html -->
<section class="technologies">
	<h2>Technologies Used</h2>
	<div class="tech-stack">
		{{#each technologies}}
		<span class="tech-tag">{{ this }}</span>
		{{/each}}
	</div>
</section>
`
			this.writeFile(basePath, 'components/technologies.html', technologiesTemplate)
		}

		// Image gallery component
		if (options.includeImageGallery) {
			const galleryTemplate = `
<!-- image-gallery.html -->
<section class="image-gallery">
	<h2>Project Gallery</h2>
	<div class="gallery-grid">
		{{#each images}}
		<div class="gallery-item">
			<img src="{{ url }}" alt="{{ alt }}" class="gallery-item__image">
			{{#if caption}}
			<p class="gallery-item__caption">{{ caption }}</p>
			{{/if}}
		</div>
		{{/each}}
	</div>
</section>
`
			this.writeFile(basePath, 'components/image-gallery.html', galleryTemplate)
		}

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

	private generateConfigFile(basePath: string, config: CaseStudyTemplateConfig): void {
		const configContent = {
			version: config.version,
			defaultClient: config.defaultClient,
			caseStudyTemplate: config.caseStudyTemplate,
			categoryTemplate: config.categoryTemplate,
			industryTemplate: config.industryTemplate,
			filterTemplate: config.filterTemplate,
			seoTemplate: config.seoTemplate,
			sitemapTemplate: config.sitemapTemplate,
			customTemplates: config.customTemplates
		}

		this.writeFile(basePath, 'config/case-study-template.json', JSON.stringify(configContent, null, 2))
	}

	private generateDocumentation(basePath: string, config: CaseStudyTemplateConfig): void {
		const documentation = `# Case Study Template Documentation

This template provides a comprehensive case study system with the following features:

## Features

- **Case Study Management**: Full CRUD operations for case studies
- **Categories**: Organize case studies by categories
- **Industries**: Organize case studies by industries
- **Technologies**: Tag case studies with technologies used
- **Challenge/Solution Format**: Structured challenge and solution presentation
- **Results Section**: Highlight key results and achievements
- **Testimonials**: Include client testimonials
- **Metrics Display**: Show key performance metrics
- **Timeline**: Display project timeline and milestones
- **Image Gallery**: Showcase project images
- **SEO**: Optimized for search engines
- **Sitemap**: XML sitemap for search engines
- **Search**: Full-text search functionality
- **Filtering**: Filter case studies by various criteria
- **Social Sharing**: Easy social media sharing
- **Analytics**: Integration with analytics services

## Configuration

The template is configured via the \`config/case-study-template.json\` file:

### Case Study Template
- \`defaultStatus\`: Default case study status (draft, published, archived)
- \`enableChallengeSolution\**: Enable challenge/solution format
- \`enableResults\**: Enable results section
- \`enableTestimonials\**: Enable testimonials section
- \`enableMetrics\**: Enable metrics display
- \`enableTimeline\**: Enable timeline display
- \`enableTechnologies\**: Enable technologies used
- \`enableImageGallery\**: Enable image gallery
- \`defaultExcerptLength\**: Default excerpt length in characters
- \`defaultImageDimensions\**: Default image dimensions

### Category Template
- \`enableDescriptions\**: Enable category descriptions
- \`enableImages\**: Enable category images
- \`enableCaseStudyCount\**: Show case study count per category

### Industry Template
- \`enableDescriptions\**: Enable industry descriptions
- \`enableImages\**: Enable industry images
- \`enableCaseStudyCount\**: Show case study count per industry

### Filter Template
- \`enableCategoryFilter\**: Enable category filtering
- \`enableIndustryFilter\**: Enable industry filtering
- \`enableTechnologyFilter\**: Enable technology filtering
- \`enableDateFilter\**: Enable date filtering
- \`enableClientFilter\**: Enable client filtering

### SEO Template
- \`defaultTitleTemplate\**: Default meta title template
- \`defaultDescriptionTemplate\**: Default meta description template
- \`enableOpenGraph\**: Enable Open Graph tags
- \`enableTwitterCards\**: Enable Twitter Card tags
- \`enableStructuredData\**: Enable structured data

### Sitemap Template
- \`enable\**: Enable/disable sitemap
- \`priorities\**: Priority levels for different content types
- \`changeFrequencies\**: Change frequencies for different content types

## Usage

1. Copy the template files to your project
2. Configure the template settings in \`config/case-study-template.json\`
3. Integrate with your case study data source
4. Customize the templates as needed

## Template Variables

### Case Study Template
- \`title\`: Case study title
- \`client\`: Client name
- \`industry\`: Industry name
- \`overview\`: Project overview
- \`challenge\**: The challenge faced
- \`solution\**: The solution provided
- \`results\**: Results achieved
- \`metrics\**: Key performance metrics
- \`timeline\**: Project timeline
- \`technologies\**: Technologies used
- \`testimonials\**: Client testimonials
- \`images\**: Project images
- \`publishedAt\**: Publication date
- \`duration\`: Project duration
- \`categories\`: Case study categories
- \`tags\`: Case study tags

### List Template
- \`title\**: List title
- \`description\**: List description
- \`caseStudies\**: List of case studies
- \`filter\**: Filter controls
- \`pagination\`: Pagination controls

### Category Template
- \`category.name\**: Category name
- \`category.description\**: Category description
- \`category.image\**: Category image
- \`category.caseStudyCount\**: Category case study count
- \`caseStudies\**: Case studies in category

### Industry Template
- \`industry.name\**: Industry name
- \`industry.description\**: Industry description
- \`industry.image\**: Industry image
- \`industry.caseStudyCount\**: Industry case study count
- \`caseStudies\**: Case studies in industry

## Customization

You can customize the templates by:

1. Modifying the HTML templates in the \`templates/\` directory
2. Adding custom CSS in the \`styles/\` directory
3. Adding custom JavaScript in the \`scripts/\` directory
4. Adding custom components in the \`components/\` directory
5. Modifying the configuration in \`config/case-study-template.json\`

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