import { mkdirSync, writeFileSync, existsSync } from 'fs'
import { join, dirname } from 'path'
import type { BlogTemplateConfig, BlogTemplateOptions, GeneratedBlogTemplate } from './types.js'

export class BlogTemplateGenerator {
	private config: BlogTemplateConfig

	constructor(config?: Partial<BlogTemplateConfig>) {
		this.config = {
			version: '1.0.0',
			defaultAuthor: 'Anonymous',
			postTemplate: {
				defaultStatus: 'draft',
				enableComments: true,
				enableReadingTime: true,
				enableTableOfContents: true,
				enableRelatedPosts: true,
				defaultExcerptLength: 200,
				defaultImageDimensions: {
					width: 1200,
					height: 630
				}
			},
			categoryTemplate: {
				enableDescriptions: true,
				enableImages: true,
				enablePostCount: true
			},
			tagTemplate: {
				enableDescriptions: true,
				enableImages: true,
				enablePostCount: true
			},
			archiveTemplate: {
				groupByYear: true,
				groupByMonth: true,
				enablePostCount: true
			},
			seoTemplate: {
				defaultTitleTemplate: '%s | %s',
				defaultDescriptionTemplate: '%s - Read more on %s',
				enableOpenGraph: true,
				enableTwitterCards: true,
				enableStructuredData: true
			},
			rssTemplate: {
				enable: true,
				feedTitle: 'Blog RSS Feed',
				feedDescription: 'Latest blog posts',
				maxItems: 50
			},
			sitemapTemplate: {
				enable: true,
				priorities: {
					home: 1.0,
					posts: 0.8,
					categories: 0.7,
					tags: 0.6,
					archives: 0.5
				},
				changeFrequencies: {
					home: 'daily',
					posts: 'weekly',
					categories: 'monthly',
					tags: 'monthly',
					archives: 'yearly'
				}
			},
			customTemplates: {},
			...config
		}
	}

	async generateTemplate(projectName: string, options: BlogTemplateOptions = {}): Promise<GeneratedBlogTemplate> {
		const {
			path = './templates/blog',
			includeCustomTemplates = true,
			includeSEOTemplates = true,
			includeRSSTemplate = true,
			includeSitemapTemplate = true,
			includeCommentSystem = true,
			includeAnalytics = true,
			includeSocialSharing = true,
			includeSearch = true,
			includeFiltering = true,
			includePagination = true,
			includeCategories = true,
			includeTags = true,
			includeArchives = true,
			includeRelatedPosts = true,
			includeReadingTime = true,
			includeTableOfContents = true,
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
				this.generatePostTemplate(templatePath, finalConfig)
				this.generateListTemplate(templatePath, finalConfig)
				this.generateHomeTemplate(templatePath, finalConfig)
			}

			// Generate category template
			if (includeCategories) {
				this.generateCategoryTemplate(templatePath, finalConfig)
			}

			// Generate tag template
			if (includeTags) {
				this.generateTagTemplate(templatePath, finalConfig)
			}

			// Generate archive template
			if (includeArchives) {
				this.generateArchiveTemplate(templatePath, finalConfig)
			}

			// Generate SEO templates
			if (includeSEOTemplates) {
				this.generateSEOTemplates(templatePath, finalConfig)
			}

			// Generate RSS template
			if (includeRSSTemplate) {
				this.generateRSSTemplate(templatePath, finalConfig)
			}

			// Generate sitemap template
			if (includeSitemapTemplate) {
				this.generateSitemapTemplate(templatePath, finalConfig)
			}

			// Generate comment system template
			if (includeCommentSystem) {
				this.generateCommentTemplate(templatePath, finalConfig)
			}

			// Generate analytics template
			if (includeAnalytics) {
				this.generateAnalyticsTemplate(templatePath, finalConfig)
			}

			// Generate social sharing template
			if (includeSocialSharing) {
				this.generateSocialSharingTemplate(templatePath, finalConfig)
			}

			// Generate search template
			if (includeSearch) {
				this.generateSearchTemplate(templatePath, finalConfig)
			}

			// Generate filter template
			if (includeFiltering) {
				this.generateFilterTemplate(templatePath, finalConfig)
			}

			// Generate pagination template
			if (includePagination) {
				this.generatePaginationTemplate(templatePath, finalConfig)
			}

			// Generate related posts template
			if (includeRelatedPosts) {
				this.generateRelatedPostsTemplate(templatePath, finalConfig)
			}

			// Generate reading time template
			if (includeReadingTime) {
				this.generateReadingTimeTemplate(templatePath, finalConfig)
			}

			// Generate table of contents template
			if (includeTableOfContents) {
				this.generateTableOfContentsTemplate(templatePath, finalConfig)
			}

			// Generate configuration file
			this.generateConfigFile(templatePath, finalConfig)

			// Generate documentation
			this.generateDocumentation(templatePath, finalConfig)

			return {
				success: true,
				message: `Blog template '${projectName}' generated successfully`,
				templatePath,
				files: generatedFiles,
				config: finalConfig
			}
		} catch (error) {
			return {
				success: false,
				message: `Failed to generate blog template: ${error instanceof Error ? error.message : 'Unknown error'}`,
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

	private generatePostTemplate(basePath: string, config: BlogTemplateConfig): void {
		const template = `
<!-- blog-post.html -->
<article class="blog-post">
	<header class="blog-post__header">
		<h1 class="blog-post__title">{{ title }}</h1>
		<div class="blog-post__meta">
			<span class="blog-post__author">{{ author }}</span>
			<span class="blog-post__date">{{ publishedAt | date }}</span>
			${config.postTemplate.enableReadingTime ? '<span class="blog-post__reading-time">{{ readingTime }} min read</span>' : ''}
		</div>
		${config.postTemplate.enableTableOfContents ? '<nav class="blog-post__toc">{{ tableOfContents }}</nav>' : ''}
	</header>

	${config.postTemplate.enableImages ? `
	<div class="blog-post__image">
		<img src="{{ featuredImage }}" alt="{{ title }}" width="${config.postTemplate.defaultImageDimensions.width}" height="${config.postTemplate.defaultImageDimensions.height}">
	</div>
	` : ''}

	<div class="blog-post__content">
		{{ content }}
	</div>

	${config.postTemplate.enableComments ? `
	<section class="blog-post__comments">
		<h2>Comments</h2>
		{{ comments }}
	</section>
	` : ''}

	${config.postTemplate.enableRelatedPosts ? `
	<section class="blog-post__related">
		<h2>Related Posts</h2>
		{{ relatedPosts }}
	</section>
	` : ''}

	<footer class="blog-post__footer">
		<div class="blog-post__categories">
			{{ categories }}
		</div>
		<div class="blog-post__tags">
			{{ tags }}
		</div>
	</footer>
</article>
`

		this.writeFile(basePath, 'templates/blog-post.html', template)
	}

	private generateListTemplate(basePath: string, config: BlogTemplateConfig): void {
		const template = `
<!-- blog-list.html -->
<section class="blog-list">
	<header class="blog-list__header">
		<h1>{{ title }}</h1>
		{{ description }}
	</header>

	<div class="blog-list__content">
		{{ posts }}
	</div>

	{{ pagination }}
</section>
`

		this.writeFile(basePath, 'templates/blog-list.html', template)
	}

	private generateHomeTemplate(basePath: string, config: BlogTemplateConfig): void {
		const template = `
<!-- blog-home.html -->
<section class="blog-home">
	<header class="blog-home__header">
		<h1>Blog</h1>
		{{ description }}
	</header>

	<div class="blog-home__featured">
		{{ featuredPosts }}
	</div>

	<div class="blog-home__recent">
		{{ recentPosts }}
	</div>

	<div class="blog-home__categories">
		{{ categories }}
	</div>

	<div class="blog-home__tags">
		{{ tags }}
	</div>
</section>
`

		this.writeFile(basePath, 'templates/blog-home.html', template)
	}

	private generateCategoryTemplate(basePath: string, config: BlogTemplateConfig): void {
		const template = `
<!-- blog-category.html -->
<section class="blog-category">
	<header class="blog-category__header">
		<h1>{{ category.name }}</h1>
		${config.categoryTemplate.enableDescriptions ? '<p class="blog-category__description">{{ category.description }}</p>' : ''}
		${config.categoryTemplate.enableImages ? '<img class="blog-category__image" src="{{ category.image }}" alt="{{ category.name }}">' : ''}
		${config.categoryTemplate.enablePostCount ? '<span class="blog-category__count">{{ category.postCount }} posts</span>' : ''}
	</header>

	<div class="blog-category__content">
		{{ posts }}
	</div>

	{{ pagination }}
</section>
`

		this.writeFile(basePath, 'templates/blog-category.html', template)
	}

	private generateTagTemplate(basePath: string, config: BlogTemplateConfig): void {
		const template = `
<!-- blog-tag.html -->
<section class="blog-tag">
	<header class="blog-tag__header">
		<h1>{{ tag.name }}</h1>
		${config.tagTemplate.enableDescriptions ? '<p class="blog-tag__description">{{ tag.description }}</p>' : ''}
		${config.tagTemplate.enableImages ? '<img class="blog-tag__image" src="{{ tag.image }}" alt="{{ tag.name }}">' : ''}
		${config.tagTemplate.enablePostCount ? '<span class="blog-tag__count">{{ tag.postCount }} posts</span>' : ''}
	</header>

	<div class="blog-tag__content">
		{{ posts }}
	</div>

	{{ pagination }}
</section>
`

		this.writeFile(basePath, 'templates/blog-tag.html', template)
	}

	private generateArchiveTemplate(basePath: string, config: BlogTemplateConfig): void {
		const template = `
<!-- blog-archive.html -->
<section class="blog-archive">
	<header class="blog-archive__header">
		<h1>Archive</h1>
	</header>

	<div class="blog-archive__content">
		{{#each archive}}
		<div class="blog-archive__year">
			<h2>{{ year }}</h2>
			{{#each months}}
			<div class="blog-archive__month">
				<h3>{{ month }}</h3>
				<ul class="blog-archive__posts">
					{{#each posts}}
					<li>
						<a href="{{ url }}">{{ title }}</a>
						<span class="blog-archive__date">{{ date }}</span>
					</li>
					{{/each}}
				</ul>
			</div>
			{{/each}}
		</div>
		{{/each}}
	</div>
</section>
`

		this.writeFile(basePath, 'templates/blog-archive.html', template)
	}

	private generateSEOTemplates(basePath: string, config: BlogTemplateConfig): void {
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
	"@type": "BlogPosting",
	"headline": "{{ title }}",
	"author": {
		"@type": "Person",
		"name": "{{ author }}"
	},
	"datePublished": "{{ publishedAt }}",
	"dateModified": "{{ updatedAt }}",
	"image": "{{ featuredImage }}",
	"description": "{{ description }}"
}
</script>
` : ''}
`

		this.writeFile(basePath, 'templates/seo-meta.html', seoTemplate)
	}

	private generateRSSTemplate(basePath: string, config: BlogTemplateConfig): void {
		const rssTemplate = `
<!-- rss.xml -->
<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
	<channel>
		<title>${config.rssTemplate.feedTitle}</title>
		<description>${config.rssTemplate.feedDescription}</description>
		<link>{{ siteUrl }}</link>
		<lastBuildDate>{{ lastBuildDate }}</lastBuildDate>

		{{#each posts}}
		<item>
			<title>{{ title }}</title>
			<description>{{ description }}</description>
			<link>{{ url }}</link>
			<guid>{{ id }}</guid>
			<pubDate>{{ publishedAt }}</pubDate>
			{{#if author}}<author>{{ author }}</author>{{/if}}
			{{#if categories}}
			<category>{{ categories }}</category>
			{{/if}}
		</item>
		{{/each}}
	</channel>
</rss>
`

		this.writeFile(basePath, 'templates/rss.xml', rssTemplate)
	}

	private generateSitemapTemplate(basePath: string, config: BlogTemplateConfig): void {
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

	{{#each posts}}
	<url>
		<loc>{{ url }}</loc>
		<lastmod>{{ lastMod }}</lastmod>
		<changefreq>${config.sitemapTemplate.changeFrequencies.posts}</changefreq>
		<priority>${config.sitemapTemplate.priorities.posts}</priority>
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

	{{#each tags}}
	<url>
		<loc>{{ url }}</loc>
		<lastmod>{{ lastMod }}</lastmod>
		<changefreq>${config.sitemapTemplate.changeFrequencies.tags}</changefreq>
		<priority>${config.sitemapTemplate.priorities.tags}</priority>
	</url>
	{{/each}}
</urlset>
`

		this.writeFile(basePath, 'templates/sitemap.xml', sitemapTemplate)
	}

	private generateCommentTemplate(basePath: string, config: BlogTemplateConfig): void {
		const commentTemplate = `
<!-- blog-comments.html -->
<section class="blog-comments">
	<h2>Comments ({{ commentCount }})</h2>

	<div class="blog-comments__list">
		{{#each comments}}
		<article class="blog-comment">
			<div class="blog-comment__header">
				<img class="blog-comment__avatar" src="{{ avatar }}" alt="{{ author }}">
				<div class="blog-comment__meta">
					<span class="blog-comment__author">{{ author }}</span>
					<span class="blog-comment__date">{{ date }}</span>
				</div>
			</div>
			<div class="blog-comment__content">
				{{ content }}
			</div>
		</article>
		{{/each}}
	</div>

	<form class="blog-comment__form">
		<h3>Leave a Comment</h3>
		<div class="form-group">
			<label for="comment-name">Name</label>
			<input type="text" id="comment-name" name="name" required>
		</div>
		<div class="form-group">
			<label for="comment-email">Email</label>
			<input type="email" id="comment-email" name="email" required>
		</div>
		<div class="form-group">
			<label for="comment-content">Comment</label>
			<textarea id="comment-content" name="content" rows="4" required></textarea>
		</div>
		<button type="submit">Submit Comment</button>
	</form>
</section>
`

		this.writeFile(basePath, 'templates/blog-comments.html', commentTemplate)
	}

	private generateAnalyticsTemplate(basePath: string, config: BlogTemplateConfig): void {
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

	private generateSocialSharingTemplate(basePath: string, config: BlogTemplateConfig): void {
		const socialTemplate = `
<!-- social-sharing.html -->
<div class="social-sharing">
	<h3>Share this post</h3>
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
		<a href="https://reddit.com/submit?url={{ url }}&title={{ title }}" target="_blank" rel="noopener">
			Reddit
		</a>
	</div>
</div>
`

		this.writeFile(basePath, 'templates/social-sharing.html', socialTemplate)
	}

	private generateSearchTemplate(basePath: string, config: BlogTemplateConfig): void {
		const searchTemplate = `
<!-- blog-search.html -->
<div class="blog-search">
	<form class="blog-search__form">
		<input type="search" name="q" placeholder="Search posts..." value="{{ query }}">
		<button type="submit">Search</button>
	</form>

	{{#if results}}
	<div class="blog-search__results">
		<h2>Search Results ({{ resultCount }})</h2>
		{{ results }}
	</div>
	{{/if}}

	{{#if noResults}}
	<div class="blog-search__no-results">
		<p>No results found for "{{ query }}"</p>
	</div>
	{{/if}}
</div>
`

		this.writeFile(basePath, 'templates/blog-search.html', searchTemplate)
	}

	private generateFilterTemplate(basePath: string, config: BlogTemplateConfig): void {
		const filterTemplate = `
<!-- blog-filter.html -->
<div class="blog-filter">
	<form class="blog-filter__form">
		<div class="blog-filter__category">
			<label for="filter-category">Category</label>
			<select id="filter-category" name="category">
				<option value="">All Categories</option>
				{{#each categories}}
				<option value="{{ id }}">{{ name }}</option>
				{{/each}}
			</select>
		</div>

		<div class="blog-filter__tag">
			<label for="filter-tag">Tag</label>
			<select id="filter-tag" name="tag">
				<option value="">All Tags</option>
				{{#each tags}}
				<option value="{{ id }}">{{ name }}</option>
				{{/each}}
			</select>
		</div>

		<div class="blog-filter__date">
			<label for="filter-date">Date Range</label>
			<input type="date" id="filter-date-start" name="dateStart">
			<input type="date" id="filter-date-end" name="dateEnd">
		</div>

		<button type="submit">Apply Filters</button>
		<button type="reset">Clear Filters</button>
	</form>
</div>
`

		this.writeFile(basePath, 'templates/blog-filter.html', filterTemplate)
	}

	private generatePaginationTemplate(basePath: string, config: BlogTemplateConfig): void {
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

		this.writeFile(basePath, 'templates/pagination.html', paginationTemplate)
	}

	private generateRelatedPostsTemplate(basePath: string, config: BlogTemplateConfig): void {
		const relatedTemplate = `
<!-- related-posts.html -->
<div class="related-posts">
	<h3>Related Posts</h3>
	<div class="related-posts__grid">
		{{#each relatedPosts}}
		<article class="related-post">
			{{#if featuredImage}}
			<img class="related-post__image" src="{{ featuredImage }}" alt="{{ title }}">
			{{/if}}
			<h4 class="related-post__title">
				<a href="{{ url }}">{{ title }}</a>
			</h4>
			<p class="related-post__excerpt">{{ excerpt }}</p>
			<div class="related-post__meta">
				<span class="related-post__date">{{ date }}</span>
				<span class="related-post__category">{{ category }}</span>
			</div>
		</article>
		{{/each}}
	</div>
</div>
`

		this.writeFile(basePath, 'templates/related-posts.html', relatedTemplate)
	}

	private generateReadingTimeTemplate(basePath: string, config: BlogTemplateConfig): void {
		const readingTimeTemplate = `
<!-- reading-time.html -->
<span class="reading-time">
	{{ readingTime }} min read
</span>
`

		this.writeFile(basePath, 'templates/reading-time.html', readingTimeTemplate)
	}

	private generateTableOfContentsTemplate(basePath: string, config: BlogTemplateConfig): void {
		const tocTemplate = `
<!-- table-of-contents.html -->
<nav class="table-of-contents">
	<h3>Table of Contents</h3>
	<ul>
		{{#each headings}}
		<li class="toc-level-{{ level }}">
			<a href="#{{ id }}">{{ text }}</a>
		</li>
		{{/each}}
	</ul>
</nav>
`

		this.writeFile(basePath, 'templates/table-of-contents.html', tocTemplate)
	}

	private generateConfigFile(basePath: string, config: BlogTemplateConfig): void {
		const configContent = {
			version: config.version,
			defaultAuthor: config.defaultAuthor,
			postTemplate: config.postTemplate,
			categoryTemplate: config.categoryTemplate,
			tagTemplate: config.tagTemplate,
			archiveTemplate: config.archiveTemplate,
			seoTemplate: config.seoTemplate,
			rssTemplate: config.rssTemplate,
			sitemapTemplate: config.sitemapTemplate,
			customTemplates: config.customTemplates
		}

		this.writeFile(basePath, 'config/blog-template.json', JSON.stringify(configContent, null, 2))
	}

	private generateDocumentation(basePath: string, config: BlogTemplateConfig): void {
		const documentation = `# Blog Template Documentation

This template provides a comprehensive blogging system with the following features:

## Features

- **Post Management**: Full CRUD operations for blog posts
- **Categories**: Organize posts into categories
- **Tags**: Tag posts for better organization
- **Comments**: Built-in comment system
- **SEO**: Optimized for search engines
- **RSS Feed**: Automatic RSS feed generation
- **Sitemap**: XML sitemap for search engines
- **Search**: Full-text search functionality
- **Filtering**: Filter posts by category, tag, and date
- **Pagination**: Paginate long lists of posts
- **Related Posts**: Show related posts based on tags and categories
- **Reading Time**: Calculate and display reading time
- **Table of Contents**: Generate TOC for long posts
- **Social Sharing**: Easy social media sharing
- **Analytics**: Integration with analytics services

## Configuration

The template is configured via the \`config/blog-template.json\` file:

### Post Template
- \`defaultStatus\`: Default post status (draft, published, archived)
- \`enableComments\`: Enable/disable comments
- \`enableReadingTime\`: Calculate and display reading time
- \`enableTableOfContents\`: Generate table of contents
- \`enableRelatedPosts\`: Show related posts
- \`defaultExcerptLength\**: Default excerpt length in characters
- \`defaultImageDimensions\**: Default image dimensions

### Category Template
- \`enableDescriptions\**: Enable category descriptions
- \`enableImages\**: Enable category images
- \`enablePostCount\**: Show post count per category

### Tag Template
- \`enableDescriptions\**: Enable tag descriptions
- \`enableImages\**: Enable tag images
- \`enablePostCount\**: Show post count per tag

### Archive Template
- \`groupByYear\**: Group posts by year
- \`groupByMonth\**: Group posts by month
- \`enablePostCount\**: Show post count in archives

### SEO Template
- \`defaultTitleTemplate\**: Default meta title template
- \`defaultDescriptionTemplate\**: Default meta description template
- \`enableOpenGraph\**: Enable Open Graph tags
- \`enableTwitterCards\**: Enable Twitter Card tags
- \`enableStructuredData\**: Enable structured data

### RSS Template
- \`enable\**: Enable/disable RSS feed
- \`feedTitle\**: RSS feed title
- \`feedDescription\**: RSS feed description
- \`maxItems\**: Maximum items in feed

### Sitemap Template
- \`enable\**: Enable/disable sitemap
- \`priorities\**: Priority levels for different content types
- \`changeFrequencies\**: Change frequencies for different content types

## Usage

1. Copy the template files to your project
2. Configure the template settings in \`config/blog-template.json\`
3. Integrate with your blog data source
4. Customize the templates as needed

## Template Variables

### Post Template
- \`title\`: Post title
- \`content\**: Post content
- \`author\**: Post author
- \`publishedAt\**: Publication date
- \`featuredImage\**: Featured image URL
- \`excerpt\**: Post excerpt
- \`categories\**: Post categories
- \`tags\**: Post tags
- \`readingTime\**: Reading time in minutes
- \`tableOfContents\**: Generated table of contents
- \`comments\**: Comments section
- \`relatedPosts\**: Related posts

### List Template
- \`title\**: List title
- \`description\**: List description
- \`posts\**: List of posts
- \`pagination\**: Pagination controls

### Category Template
- \`category.name\**: Category name
- \`category.description\**: Category description
- \`category.image\**: Category image
- \`category.postCount\**: Category post count
- \`posts\**: Posts in category

### Tag Template
- \`tag.name\**: Tag name
- \`tag.description\**: Tag description
- \`tag.image\**: Tag image
- \`tag.postCount\**: Tag post count
- \`posts\**: Posts with tag

## Customization

You can customize the templates by:

1. Modifying the HTML templates in the \`templates/\` directory
2. Adding custom CSS in the \`styles/\` directory
3. Adding custom JavaScript in the \`scripts/\` directory
4. Adding custom components in the \`components/\` directory
5. Modifying the configuration in \`config/blog-template.json\`

## Integration

This template is designed to work with various blogging platforms and static site generators. The template uses a simple variable substitution system that can be easily integrated with your preferred templating engine.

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