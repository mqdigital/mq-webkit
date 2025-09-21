import { mkdirSync, writeFileSync, existsSync } from 'fs'
import { join, dirname } from 'path'
import type { ProjectTemplateConfig, ProjectTemplateOptions, GeneratedProjectTemplate } from './types.js'

export class ProjectTemplateGenerator {
	private config: ProjectTemplateConfig

	constructor(config?: Partial<ProjectTemplateConfig>) {
		this.config = {
			version: '1.0.0',
			defaultClient: 'Anonymous Client',
			projectTemplate: {
				defaultStatus: 'planning',
				enablePhases: true,
				enableMilestones: true,
				enableTasks: true,
				enableTeam: true,
				enableBudget: true,
				enableTimeline: true,
				enableTechnologies: true,
				enableDeliverables: true,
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
				enableProjectCount: true
			},
			technologyTemplate: {
				enableDescriptions: true,
				enableIcons: true,
				enableProjectCount: true
			},
			statusTemplate: {
				enableDescriptions: true,
				enableColors: true,
				enableProjectCount: true
			},
			filterTemplate: {
				enableCategoryFilter: true,
				enableTechnologyFilter: true,
				enableStatusFilter: true,
				enableDateFilter: true,
				enableClientFilter: true,
				enableBudgetFilter: true
			},
			seoTemplate: {
				defaultTitleTemplate: '%s | %s Project',
				defaultDescriptionTemplate: '%s - Learn about our project with %s',
				enableOpenGraph: true,
				enableTwitterCards: true,
				enableStructuredData: true
			},
			sitemapTemplate: {
				enable: true,
				priorities: {
					home: 1.0,
					projects: 0.8,
					categories: 0.7,
					technologies: 0.6
				},
				changeFrequencies: {
					home: 'weekly',
					projects: 'weekly',
					categories: 'monthly',
					technologies: 'monthly'
				}
			},
			customTemplates: {},
			...config
		}
	}

	async generateTemplate(projectName: string, options: ProjectTemplateOptions = {}): Promise<GeneratedProjectTemplate> {
		const {
			path = './templates/projects',
			includeCustomTemplates = true,
			includeSEOTemplates = true,
			includeSitemapTemplate = true,
			includePhases = true,
			includeMilestones = true,
			includeTasks = true,
			includeTeam = true,
			includeBudget = true,
			includeTimeline = true,
			includeTechnologies = true,
			includeDeliverables = true,
			includeImageGallery = true,
			includeCategories = true,
			includeTechnologiesList = true,
			includeStatus = true,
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
				this.generateProjectTemplate(templatePath, finalConfig)
				this.generateListTemplate(templatePath, finalConfig)
				this.generateHomeTemplate(templatePath, finalConfig)
			}

			// Generate category template
			if (includeCategories) {
				this.generateCategoryTemplate(templatePath, finalConfig)
			}

			// Generate technology template
			if (includeTechnologiesList) {
				this.generateTechnologyTemplate(templatePath, finalConfig)
			}

			// Generate status template
			if (includeStatus) {
				this.generateStatusTemplate(templatePath, finalConfig)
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
				includePhases,
				includeMilestones,
				includeTasks,
				includeTeam,
				includeBudget,
				includeTimeline,
				includeTechnologies,
				includeDeliverables,
				includeImageGallery
			})

			// Generate configuration file
			this.generateConfigFile(templatePath, finalConfig)

			// Generate documentation
			this.generateDocumentation(templatePath, finalConfig)

			return {
				success: true,
				message: `Project template '${projectName}' generated successfully`,
				templatePath,
				files: generatedFiles,
				config: finalConfig
			}
		} catch (error) {
			return {
				success: false,
				message: `Failed to generate project template: ${error instanceof Error ? error.message : 'Unknown error'}`,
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

	private generateProjectTemplate(basePath: string, config: ProjectTemplateConfig): void {
		const template = `
<!-- project.html -->
<article class="project">
	<header class="project__header">
		<h1 class="project__title">{{ title }}</h1>
		<div class="project__meta">
			<span class="project__client">{{ client }}</span>
			<span class="project__status status-{{ status }}">{{ status }}</span>
			<span class="project__date">{{ startDate | date }} - {{ endDate | date }}</span>
			{{#if duration}}
			<span class="project__duration">{{ duration }}</span>
			{{/if}}
		</div>
	</header>

	${config.projectTemplate.enableImageGallery ? `
	<div class="project__gallery">
		{{#each images}}
		<img src="{{ url }}" alt="{{ alt }}" class="project__image">
		{{/each}}
	</div>
	` : ''}

	<div class="project__content">
		<div class="project__overview">
			{{ overview }}
		</div>

		${config.projectTemplate.enablePhases ? `
		<section class="project__phases">
			<h2>Project Phases</h2>
			<div class="phases">
				{{#each phases}}
				<div class="phase">
					<h3>{{ name }}</h3>
					{{ description }}
					<div class="phase__duration">{{ startDate | date }} - {{ endDate | date }}</div>
				</div>
				{{/each}}
			</div>
		</section>
		` : ''}

		${config.projectTemplate.enableMilestones ? `
		<section class="project__milestones">
			<h2>Key Milestones</h2>
			<div class="milestones">
				{{#each milestones}}
				<div class="milestone">
					<div class="milestone__date">{{ date | date }}</div>
					<div class="milestone__content">
						<h3>{{ title }}</h3>
						{{ description }}
						{{#if completed}}
						<div class="milestone__status completed">Completed</div>
						{{/if}}
					</div>
				</div>
				{{/each}}
			</div>
		</section>
		` : ''}

		${config.projectTemplate.enableTasks ? `
		<section class="project__tasks">
			<h2>Tasks</h2>
			<div class="tasks">
				{{#each tasks}}
				<div class="task status-{{ status }}">
					<input type="checkbox" {{#if completed}}checked{{/if}} disabled>
					<div class="task__content">
						<h4>{{ title }}</h4>
						{{ description }}
						<div class="task__meta">
							<span class="task__assignee">{{ assignee }}</span>
							<span class="task__due-date">{{ dueDate | date }}</span>
						</div>
					</div>
				</div>
				{{/each}}
			</div>
		</section>
		` : ''}

		${config.projectTemplate.enableTeam ? `
		<section class="project__team">
			<h2>Team Members</h2>
			<div class="team">
				{{#each team}}
				<div class="team-member">
					{{#if avatar}}
					<img src="{{ avatar }}" alt="{{ name }}" class="team-member__avatar">
					{{/if}}
					<div class="team-member__info">
						<h4>{{ name }}</h4>
						<span class="team-member__role">{{ role }}</span>
					</div>
				</div>
				{{/each}}
			</div>
		</section>
		` : ''}

		${config.projectTemplate.enableBudget ? `
		<section class="project__budget">
			<h2>Budget</h2>
			<div class="budget">
				<div class="budget__total">
					<span class="budget__label">Total Budget:</span>
					<span class="budget__amount">{{ budget.total | currency }}</span>
				</div>
				<div class="budget__spent">
					<span class="budget__label">Amount Spent:</span>
					<span class="budget__amount">{{ budget.spent | currency }}</span>
				</div>
				<div class="budget__remaining">
					<span class="budget__label">Remaining:</span>
					<span class="budget__amount">{{ budget.remaining | currency }}</span>
				</div>
				<div class="budget__progress">
					<div class="budget__progress-bar" style="width: {{ budget.percentage }}%"></div>
				</div>
			</div>
		</section>
		` : ''}

		${config.projectTemplate.enableTimeline ? `
		<section class="project__timeline">
			<h2>Project Timeline</h2>
			<div class="timeline">
				{{#each timeline}}
				<div class="timeline__item">
					<div class="timeline__date">{{ date | date }}</div>
					<div class="timeline__content">
						<h3>{{ title }}</h3>
						{{ description }}
						{{#if completed}}
						<div class="timeline__status completed">Completed</div>
						{{/if}}
					</div>
				</div>
				{{/each}}
			</div>
		</section>
		` : ''}

		${config.projectTemplate.enableTechnologies ? `
		<section class="project__technologies">
			<h2>Technologies Used</h2>
			<div class="tech-stack">
				{{#each technologies}}
				<span class="tech-tag">{{ this }}</span>
				{{/each}}
			</div>
		</section>
		` : ''}

		${config.projectTemplate.enableDeliverables ? `
		<section class="project__deliverables">
			<h2>Deliverables</h2>
			<div class="deliverables">
				{{#each deliverables}}
				<div class="deliverable">
					<h4>{{ title }}</h4>
					{{ description }}
					{{#if file}}
					<a href="{{ file }}" class="deliverable__file">Download</a>
					{{/if}}
					<div class="deliverable__status status-{{ status }}">{{ status }}</div>
				</div>
				{{/each}}
			</div>
		</section>
		` : ''}
	</div>

	<footer class="project__footer">
		<div class="project__categories">
			{{ categories }}
		</div>
		<div class="project__tags">
			{{ tags }}
		</div>
		{{ socialSharing }}
	</footer>
</article>
`

		this.writeFile(basePath, 'templates/project.html', template)
	}

	private generateListTemplate(basePath: string, config: ProjectTemplateConfig): void {
		const template = `
<!-- project-list.html -->
<section class="project-list">
	<header class="project-list__header">
		<h1>{{ title }}</h1>
		{{ description }}
	</header>

	{{ filter }}

	<div class="project-list__content">
		{{ projects }}
	</div>

	{{ pagination }}
</section>
`

		this.writeFile(basePath, 'templates/project-list.html', template)
	}

	private generateHomeTemplate(basePath: string, config: ProjectTemplateConfig): void {
		const template = `
<!-- project-home.html -->
<section class="project-home">
	<header class="project-home__header">
		<h1>Projects</h1>
		{{ description }}
	</header>

	<div class="project-home__featured">
		{{ featuredProjects }}
	</div>

	<div class="project-home__recent">
		{{ recentProjects }}
	</div>

	<div class="project-home__technologies">
		{{ technologies }}
	</div>

	<div class="project-home__categories">
		{{ categories }}
	</div>
</section>
`

		this.writeFile(basePath, 'templates/project-home.html', template)
	}

	private generateCategoryTemplate(basePath: string, config: ProjectTemplateConfig): void {
		const template = `
<!-- project-category.html -->
<section class="project-category">
	<header class="project-category__header">
		<h1>{{ category.name }}</h1>
		${config.categoryTemplate.enableDescriptions ? '<p class="project-category__description">{{ category.description }}</p>' : ''}
		${config.categoryTemplate.enableImages ? '<img class="project-category__image" src="{{ category.image }}" alt="{{ category.name }}">' : ''}
		${config.categoryTemplate.enableProjectCount ? '<span class="project-category__count">{{ category.projectCount }} projects</span>' : ''}
	</header>

	<div class="project-category__content">
		{{ projects }}
	</div>

	{{ pagination }}
</section>
`

		this.writeFile(basePath, 'templates/project-category.html', template)
	}

	private generateTechnologyTemplate(basePath: string, config: ProjectTemplateConfig): void {
		const template = `
<!-- project-technology.html -->
<section class="project-technology">
	<header class="project-technology__header">
		<h1>{{ technology.name }}</h1>
		${config.technologyTemplate.enableDescriptions ? '<p class="project-technology__description">{{ technology.description }}</p>' : ''}
		${config.technologyTemplate.enableIcons ? '<img class="project-technology__icon" src="{{ technology.icon }}" alt="{{ technology.name }}">' : ''}
		${config.technologyTemplate.enableProjectCount ? '<span class="project-technology__count">{{ technology.projectCount }} projects</span>' : ''}
	</header>

	<div class="project-technology__content">
		{{ projects }}
	</div>

	{{ pagination }}
</section>
`

		this.writeFile(basePath, 'templates/project-technology.html', template)
	}

	private generateStatusTemplate(basePath: string, config: ProjectTemplateConfig): void {
		const template = `
<!-- project-status.html -->
<section class="project-status">
	<header class="project-status__header">
		<h1>{{ status.name }}</h1>
		${config.statusTemplate.enableDescriptions ? '<p class="project-status__description">{{ status.description }}</p>' : ''}
		${config.statusTemplate.enableProjectCount ? '<span class="project-status__count">{{ status.projectCount }} projects</span>' : ''}
	</header>

	<div class="project-status__content">
		{{ projects }}
	</div>

	{{ pagination }}
</section>
`

		this.writeFile(basePath, 'templates/project-status.html', template)
	}

	private generateFilterTemplate(basePath: string, config: ProjectTemplateConfig): void {
		const template = `
<!-- project-filter.html -->
<div class="project-filter">
	<form class="project-filter__form">
		${config.filterTemplate.enableCategoryFilter ? `
		<div class="project-filter__category">
			<label for="filter-category">Category</label>
			<select id="filter-category" name="category">
				<option value="">All Categories</option>
				{{#each categories}}
				<option value="{{ id }}">{{ name }}</option>
				{{/each}}
			</select>
		</div>
		` : ''}

		${config.filterTemplate.enableTechnologyFilter ? `
		<div class="project-filter__technology">
			<label for="filter-technology">Technology</label>
			<select id="filter-technology" name="technology">
				<option value="">All Technologies</option>
				{{#each technologies}}
				<option value="{{ id }}">{{ name }}</option>
				{{/each}}
			</select>
		</div>
		` : ''}

		${config.filterTemplate.enableStatusFilter ? `
		<div class="project-filter__status">
			<label for="filter-status">Status</label>
			<select id="filter-status" name="status">
				<option value="">All Statuses</option>
				{{#each statuses}}
				<option value="{{ id }}">{{ name }}</option>
				{{/each}}
			</select>
		</div>
		` : ''}

		${config.filterTemplate.enableDateFilter ? `
		<div class="project-filter__date">
			<label for="filter-date">Date Range</label>
			<input type="date" id="filter-date-start" name="dateStart">
			<input type="date" id="filter-date-end" name="dateEnd">
		</div>
		` : ''}

		${config.filterTemplate.enableClientFilter ? `
		<div class="project-filter__client">
			<label for="filter-client">Client</label>
			<input type="text" id="filter-client" name="client" placeholder="Search by client...">
		</div>
		` : ''}

		${config.filterTemplate.enableBudgetFilter ? `
		<div class="project-filter__budget">
			<label for="filter-budget">Budget Range</label>
			<input type="number" id="filter-budget-min" name="budgetMin" placeholder="Min budget">
			<input type="number" id="filter-budget-max" name="budgetMax" placeholder="Max budget">
		</div>
		` : ''}

		<button type="submit">Apply Filters</button>
		<button type="reset">Clear Filters</button>
	</form>
</div>
`

		this.writeFile(basePath, 'templates/project-filter.html', template)
	}

	private generateSearchTemplate(basePath: string, config: ProjectTemplateConfig): void {
		const template = `
<!-- project-search.html -->
<div class="project-search">
	<form class="project-search__form">
		<input type="search" name="q" placeholder="Search projects..." value="{{ query }}">
		<button type="submit">Search</button>
	</form>

	{{#if results}}
	<div class="project-search__results">
		<h2>Search Results ({{ resultCount }})</h2>
		{{ results }}
	</div>
	{{/if}}

	{{#if noResults}}
	<div class="project-search__no-results">
		<p>No results found for "{{ query }}"</p>
	</div>
	{{/if}}
</div>
`

		this.writeFile(basePath, 'templates/project-search.html', template)
	}

	private generateSEOTemplates(basePath: string, config: ProjectTemplateConfig): void {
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
	"@type": "Project",
	"name": "{{ title }}",
	"author": {
		"@type": "Organization",
		"name": "{{ organization }}"
	},
	"dateCreated": "{{ createdAt }}",
	"dateModified": "{{ updatedAt }}",
	"image": "{{ featuredImage }}",
	"description": "{{ description }}",
	"client": "{{ client }}",
	"status": "{{ status }}"
}
</script>
` : ''}
`

		this.writeFile(basePath, 'templates/seo-meta.html', seoTemplate)
	}

	private generateSitemapTemplate(basePath: string, config: ProjectTemplateConfig): void {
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

	{{#each projects}}
	<url>
		<loc>{{ url }}</loc>
		<lastmod>{{ lastMod }}</lastmod>
		<changefreq>${config.sitemapTemplate.changeFrequencies.projects}</changefreq>
		<priority>${config.sitemapTemplate.priorities.projects}</priority>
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

	{{#each technologies}}
	<url>
		<loc>{{ url }}</loc>
		<lastmod>{{ lastMod }}</lastmod>
		<changefreq>${config.sitemapTemplate.changeFrequencies.technologies}</changefreq>
		<priority>${config.sitemapTemplate.priorities.technologies}</priority>
	</url>
	{{/each}}
</urlset>
`

		this.writeFile(basePath, 'templates/sitemap.xml', sitemapTemplate)
	}

	private generateSocialSharingTemplate(basePath: string, config: ProjectTemplateConfig): void {
		const socialTemplate = `
<!-- social-sharing.html -->
<div class="social-sharing">
	<h3>Share this project</h3>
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

	private generateAnalyticsTemplate(basePath: string, config: ProjectTemplateConfig): void {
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

	private generateComponentTemplates(basePath: string, config: ProjectTemplateConfig, options: {
		includePhases: boolean
		includeMilestones: boolean
		includeTasks: boolean
		includeTeam: boolean
		includeBudget: boolean
		includeTimeline: boolean
		includeTechnologies: boolean
		includeDeliverables: boolean
		includeImageGallery: boolean
	}): void {
		// Phases component
		if (options.includePhases) {
			const phasesTemplate = `
<!-- phases.html -->
<section class="phases">
	<h2>Project Phases</h2>
	<div class="phases__list">
		{{#each phases}}
		<div class="phase">
			<h3>{{ name }}</h3>
			{{ description }}
			<div class="phase__duration">{{ startDate | date }} - {{ endDate | date }}</div>
		</div>
		{{/each}}
	</div>
</section>
`
			this.writeFile(basePath, 'components/phases.html', phasesTemplate)
		}

		// Milestones component
		if (options.includeMilestones) {
			const milestonesTemplate = `
<!-- milestones.html -->
<section class="milestones">
	<h2>Key Milestones</h2>
	<div class="milestones__list">
		{{#each milestones}}
		<div class="milestone">
			<div class="milestone__date">{{ date | date }}</div>
			<div class="milestone__content">
				<h3>{{ title }}</h3>
				{{ description }}
				{{#if completed}}
				<div class="milestone__status completed">Completed</div>
				{{/if}}
			</div>
		</div>
		{{/each}}
	</div>
</section>
`
			this.writeFile(basePath, 'components/milestones.html', milestonesTemplate)
		}

		// Tasks component
		if (options.includeTasks) {
			const tasksTemplate = `
<!-- tasks.html -->
<section class="tasks">
	<h2>Tasks</h2>
	<div class="tasks__list">
		{{#each tasks}}
		<div class="task status-{{ status }}">
			<input type="checkbox" {{#if completed}}checked{{/if}} disabled>
			<div class="task__content">
				<h4>{{ title }}</h4>
				{{ description }}
				<div class="task__meta">
					<span class="task__assignee">{{ assignee }}</span>
					<span class="task__due-date">{{ dueDate | date }}</span>
				</div>
			</div>
		</div>
		{{/each}}
	</div>
</section>
`
			this.writeFile(basePath, 'components/tasks.html', tasksTemplate)
		}

		// Team component
		if (options.includeTeam) {
			const teamTemplate = `
<!-- team.html -->
<section class="team">
	<h2>Team Members</h2>
	<div class="team__grid">
		{{#each team}}
		<div class="team-member">
			{{#if avatar}}
			<img src="{{ avatar }}" alt="{{ name }}" class="team-member__avatar">
			{{/if}}
			<div class="team-member__info">
				<h4>{{ name }}</h4>
				<span class="team-member__role">{{ role }}</span>
			</div>
		</div>
		{{/each}}
	</div>
</section>
`
			this.writeFile(basePath, 'components/team.html', teamTemplate)
		}

		// Budget component
		if (options.includeBudget) {
			const budgetTemplate = `
<!-- budget.html -->
<section class="budget">
	<h2>Budget</h2>
	<div class="budget__overview">
		<div class="budget__total">
			<span class="budget__label">Total Budget:</span>
			<span class="budget__amount">{{ budget.total | currency }}</span>
		</div>
		<div class="budget__spent">
			<span class="budget__label">Amount Spent:</span>
			<span class="budget__amount">{{ budget.spent | currency }}</span>
		</div>
		<div class="budget__remaining">
			<span class="budget__label">Remaining:</span>
			<span class="budget__amount">{{ budget.remaining | currency }}</span>
		</div>
		<div class="budget__progress">
			<div class="budget__progress-bar" style="width: {{ budget.percentage }}%"></div>
		</div>
	</div>
</section>
`
			this.writeFile(basePath, 'components/budget.html', budgetTemplate)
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
			<div class="timeline__date">{{ date | date }}</div>
			<div class="timeline__content">
				<h3>{{ title }}</h3>
				{{ description }}
				{{#if completed}}
				<div class="timeline__status completed">Completed</div>
				{{/if}}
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

		// Deliverables component
		if (options.includeDeliverables) {
			const deliverablesTemplate = `
<!-- deliverables.html -->
<section class="deliverables">
	<h2>Deliverables</h2>
	<div class="deliverables__list">
		{{#each deliverables}}
		<div class="deliverable">
			<h4>{{ title }}</h4>
			{{ description }}
			{{#if file}}
			<a href="{{ file }}" class="deliverable__file">Download</a>
			{{/if}}
			<div class="deliverable__status status-{{ status }}">{{ status }}</div>
		</div>
		{{/each}}
	</div>
</section>
`
			this.writeFile(basePath, 'components/deliverables.html', deliverablesTemplate)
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

	private generateConfigFile(basePath: string, config: ProjectTemplateConfig): void {
		const configContent = {
			version: config.version,
			defaultClient: config.defaultClient,
			projectTemplate: config.projectTemplate,
			categoryTemplate: config.categoryTemplate,
			technologyTemplate: config.technologyTemplate,
			statusTemplate: config.statusTemplate,
			filterTemplate: config.filterTemplate,
			seoTemplate: config.seoTemplate,
			sitemapTemplate: config.sitemapTemplate,
			customTemplates: config.customTemplates
		}

		this.writeFile(basePath, 'config/project-template.json', JSON.stringify(configContent, null, 2))
	}

	private generateDocumentation(basePath: string, config: ProjectTemplateConfig): void {
		const documentation = `# Project Template Documentation

This template provides a comprehensive project management system with the following features:

## Features

- **Project Management**: Full CRUD operations for projects
- **Categories**: Organize projects by categories
- **Technologies**: Tag projects with technologies used
- **Status Tracking**: Track project status (planning, in-progress, completed, etc.)
- **Phases**: Break down projects into phases
- **Milestones**: Track key project milestones
- **Tasks**: Manage project tasks with assignments and due dates
- **Team Management**: Display team members and roles
- **Budget Tracking**: Track project budget and expenses
- **Timeline**: Display project timeline and progress
- **Deliverables**: Track project deliverables
- **Image Gallery**: Showcase project images
- **SEO**: Optimized for search engines
- **Sitemap**: XML sitemap for search engines
- **Search**: Full-text search functionality
- **Filtering**: Filter projects by various criteria
- **Social Sharing**: Easy social media sharing
- **Analytics**: Integration with analytics services

## Configuration

The template is configured via the \`config/project-template.json\` file:

### Project Template
- \`defaultStatus\`: Default project status (planning, in-progress, completed, on-hold, cancelled)
- \`enablePhases\**: Enable project phases
- \`enableMilestones\**: Enable milestones
- \`enableTasks\**: Enable tasks
- \`enableTeam\**: Enable team members
- \`enableBudget\**: Enable budget display
- \`enableTimeline\**: Enable timeline
- \`enableTechnologies\**: Enable technologies used
- \`enableDeliverables\**: Enable deliverables
- \`enableImageGallery\**: Enable image gallery
- \`defaultExcerptLength\**: Default excerpt length in characters
- \`defaultImageDimensions\**: Default image dimensions

### Category Template
- \`enableDescriptions\**: Enable category descriptions
- \`enableImages\**: Enable category images
- \`enableProjectCount\**: Show project count per category

### Technology Template
- \`enableDescriptions\**: Enable technology descriptions
- \`enableIcons\**: Enable technology icons
- \`enableProjectCount\**: Show project count per technology

### Status Template
- \`enableDescriptions\**: Enable status descriptions
- \`enableColors\**: Enable status colors
- \`enableProjectCount\**: Show project count per status

### Filter Template
- \`enableCategoryFilter\**: Enable category filtering
- \`enableTechnologyFilter\**: Enable technology filtering
- \`enableStatusFilter\**: Enable status filtering
- \`enableDateFilter\**: Enable date filtering
- \`enableClientFilter\**: Enable client filtering
- \`enableBudgetFilter\**: Enable budget filtering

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
2. Configure the template settings in \`config/project-template.json\`
3. Integrate with your project data source
4. Customize the templates as needed

## Template Variables

### Project Template
- \`title\`: Project title
- \`client\`: Client name
- \`status\`: Project status
- \`overview\`: Project overview
- \`phases\**: Project phases
- \`milestones\**: Key milestones
- \`tasks\**: Project tasks
- \`team\`: Team members
- \`budget\`: Project budget information
- \`timeline\`: Project timeline
- \`technologies\**: Technologies used
- \`deliverables\**: Project deliverables
- \`images\`: Project images
- \`startDate\`: Project start date
- \`endDate\`: Project end date
- \`duration\`: Project duration
- \`categories\`: Project categories
- \`tags\`: Project tags

### List Template
- \`title\**: List title
- \`description\**: List description
- \`projects\**: List of projects
- \`filter\**: Filter controls
- \`pagination\`: Pagination controls

### Category Template
- \`category.name\**: Category name
- \`category.description\**: Category description
- \`category.image\**: Category image
- \`category.projectCount\**: Category project count
- \`projects\**: Projects in category

### Technology Template
- \`technology.name\**: Technology name
- \`technology.description\**: Technology description
- \`technology.icon\**: Technology icon
- \`technology.projectCount\**: Technology project count
- \`projects\**: Projects using technology

### Status Template
- \`status.name\**: Status name
- \`status.description\**: Status description
- \`status.projectCount\**: Status project count
- \`projects\**: Projects with status

## Customization

You can customize the templates by:

1. Modifying the HTML templates in the \`templates/\` directory
2. Adding custom CSS in the \`styles/\` directory
3. Adding custom JavaScript in the \`scripts/\` directory
4. Adding custom components in the \`components/\` directory
5. Modifying the configuration in \`config/project-template.json\`

## Integration

This template is designed to work with various project management systems and content management systems. The template uses a simple variable substitution system that can be easily integrated with your preferred templating engine.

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