import { error } from '@sveltejs/kit'
import type { RequestEvent } from '@sveltejs/kit'
import { createError, ErrorCodes } from '../../utils/validation'
import type { BlogPost, CaseStudy, Project } from '../../types/models'

// Helper function to handle errors
function handleApiError(error: unknown): never {
	console.error('RSS Error:', error)

	if (error instanceof Error) {
		switch (error.name) {
			case 'NotFoundError':
				throw error(404, 'Resource not found')
			case 'ValidationError':
				throw error(400, 'Validation failed')
			default:
				throw error(500, 'Internal server error')
		}
	}

	throw error(500, 'Internal server error')
}

// Helper function to generate RSS XML
function generateRSSXML(
	items: (BlogPost | CaseStudy | Project)[],
	title: string,
	description: string,
	link: string,
	feedUrl: string
): string {
	const now = new Date().toISOString()

	return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:content="http://purl.org/rss/1.0/modules/content/" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(title)}</title>
    <description>${escapeXml(description)}</description>
    <link>${escapeXml(link)}</link>
    <atom:link href="${escapeXml(feedUrl)}" rel="self" type="application/rss+xml"/>
    <language>en-us</language>
    <lastBuildDate>${formatDate(new Date())}</lastBuildDate>
    <generator>WebKit Studio RSS Generator</generator>
    ${items.map(item => generateItemXML(item, link)).join('\n    ')}
  </channel>
</rss>`

function generateItemXML(item: BlogPost | CaseStudy | Project, siteUrl: string): string {
	const title = 'title' in item ? item.title : item.title
	const description = 'description' in item ? item.description : item.description
	const url = `${siteUrl}${'url' in item ? item.url : `/${item.slug}`}`
	const pubDate = 'publishedAt' in item ? item.publishedAt : ('completedAt' in item ? item.completedAt : new Date())
	const content = 'content' in item ? item.content : description

	return `<item>
    <title>${escapeXml(title)}</title>
    <description>${escapeXml(description)}</description>
    <link>${escapeXml(url)}</link>
    <guid isPermaLink="true">${escapeXml(url)}</guid>
    <pubDate>${formatDate(pubDate)}</pubDate>
    ${'content' in item ? `<content:encoded><![CDATA[${content}]]></content:encoded>` : ''}
    ${generateItemExtensions(item)}
  </item>`
}

function generateItemExtensions(item: BlogPost | CaseStudy | Project): string {
	let extensions = ''

	// Blog post extensions
	if ('author' in item) {
		extensions += `<author>${escapeXml(item.author)}</author>\n    `
		extensions += `<category>${escapeXml(item.category)}</category>\n    `
		if (item.tags && item.tags.length > 0) {
			item.tags.forEach(tag => {
				extensions += `<category>${escapeXml(tag)}</category>\n    `
			})
		}
	}

	// Case study extensions
	if ('client' in item) {
		extensions += `<category>Client: ${escapeXml(item.client)}</category>\n    `
		extensions += `<category>Industry: ${escapeXml(item.industry)}</category>\n    `
	}

	// Project extensions
	if ('technologies' in item && item.technologies.length > 0) {
		item.technologies.forEach(tech => {
			extensions += `<category>Technology: ${escapeXml(tech)}</category>\n    `
		})
	}

	return extensions.trim()
}

// Helper functions
function escapeXml(text: string): string {
	return text
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;')
		.replace(/'/g, '&apos;')
}

function formatDate(date: Date): string {
	return date.toUTCString()
}

// Mock data generators
function generateMockBlogPosts(count: number): BlogPost[] {
	return Array.from({ length: count }, (_, i) => ({
		id: `post-${i + 1}`,
		slug: `blog-post-${i + 1}`,
		title: `Blog Post ${i + 1}: Latest Web Development Trends`,
		content: `<p>This is the content of blog post ${i + 1}. It covers the latest trends in web development including SvelteKit, modern JavaScript frameworks, and best practices for building performant applications.</p>

<h2>Key Topics Covered</h2>
<ul>
<li>SvelteKit and its advantages</li>
<li>Modern JavaScript patterns</li>
<li>Performance optimization techniques</li>
<li>Accessibility best practices</li>
</ul>

<p>Stay tuned for more insights into the world of web development!</p>`,
		excerpt: `Latest insights on web development trends and best practices in post ${i + 1}.`,
		author: ['Alex Thompson', 'Maria Garcia', 'David Kim'][i % 3],
		publishedAt: new Date(Date.now() - (i * 3 * 24 * 60 * 60 * 1000)), // 3-day intervals
		updatedAt: new Date(Date.now() - (i * 3 * 24 * 60 * 60 * 1000)),
		featured: i < 2,
		category: ['Technology', 'Design', 'Business'][i % 3],
		tags: ['web development', 'sveltekit', 'javascript', 'tutorial', 'best practices'],
		image: `https://example.com/images/blog/post-${i + 1}.jpg`,
		status: 'published',
		url: `/blog/blog-post-${i + 1}`
	}))
}

function generateMockCaseStudies(count: number): CaseStudy[] {
	return Array.from({ length: count }, (_, i) => ({
		id: `case-study-${i + 1}`,
		slug: `case-study-${i + 1}`,
		title: `Case Study ${i + 1}: Transforming ${['E-commerce', 'Healthcare', 'Finance', 'Education'][i % 4]} Platform`,
		client: ['TechCorp Inc.', 'HealthPlus', 'FinanceFlow', 'EduTech'][i % 4],
		industry: ['Technology', 'E-commerce', 'Healthcare', 'Finance', 'Education'][i % 5],
		challenge: `Client faced significant challenges with their existing platform including poor user experience, slow performance, and outdated technology stack.`,
		solution: `We implemented a complete solution using modern technologies, focusing on user experience, performance optimization, and scalability.`,
		results: `Achieved remarkable results including ${[300, 250, 400, 180][i % 4]}% increase in user engagement and significant performance improvements.`,
		technologies: ['SvelteKit', 'Node.js', 'TypeScript', 'PostgreSQL', 'Docker'],
		duration: `${[3, 4, 6, 2][i % 4]} months`,
		image: `https://example.com/images/case-studies/case-study-${i + 1}.jpg`,
		featured: i < 2,
		publishedAt: new Date(Date.now() - (i * 14 * 24 * 60 * 60 * 1000)), // 2-week intervals
		status: 'published',
		url: `/case-studies/case-study-${i + 1}`
	}))
}

function generateMockProjects(count: number): Project[] {
	return Array.from({ length: count }, (_, i) => ({
		id: `project-${i + 1}`,
		slug: `project-${i + 1}`,
		title: `Project ${i + 1}: ${['Website Redesign', 'Mobile App', 'E-commerce Platform', 'Dashboard'][i % 4]}`,
		description: `A comprehensive ${['website redesign', 'mobile application', 'e-commerce platform', 'analytics dashboard'][i % 4]} built with modern technologies.`,
		technologies: ['SvelteKit', 'Tailwind CSS', 'TypeScript', 'Node.js', 'React Native', 'Firebase'],
		githubUrl: `https://github.com/example/project-${i + 1}`,
		liveUrl: `https://project-${i + 1}.example.com`,
		image: `https://example.com/images/projects/project-${i + 1}.jpg`,
		featured: i < 3,
		completedAt: new Date(Date.now() - (i * 7 * 24 * 60 * 60 * 1000)), // Weekly intervals
		status: 'completed',
		url: `/portfolio/project-${i + 1}`
	}))
}

// GET /api/v1/rss/blog - RSS feed for blog posts
export async function getBlogRSS({ url }: RequestEvent): Promise<Response> {
	try {
		const searchParams = new URL(url).searchParams
		const limit = parseInt(searchParams.get('limit') || '20')
		const category = searchParams.get('category') || undefined

		// Validate limit
		if (limit < 1 || limit > 100) {
			throw error(400, 'Limit must be between 1 and 100')
		}

		// Generate mock blog posts
		let posts = generateMockPosts(limit)

		// Filter by category if specified
		if (category) {
			posts = posts.filter(post => post.category.toLowerCase() === category.toLowerCase())
		}

		// Sort by publish date (newest first)
		posts.sort((a, b) => b.publishedAt.getTime() - a.publishedAt.getTime())

		// Generate RSS XML
		const siteUrl = 'https://webkitstudio.com'
		const feedUrl = `${siteUrl}/api/v1/rss/blog${category ? `?category=${category}` : ''}`

		const rssXml = generateRSSXML(
			posts,
			'WebKit Studio Blog',
			'Latest insights on web development, design, and technology from the WebKit Studio team.',
			siteUrl + '/blog',
			feedUrl
		)

		return new Response(rssXml, {
			headers: {
				'Content-Type': 'application/rss+xml; charset=utf-8',
				'Cache-Control': 'public, max-age=3600' // Cache for 1 hour
			}
		})

	} catch (error) {
		return handleApiError(error)
	}
}

// GET /api/v1/rss/case-studies - RSS feed for case studies
export async function getCaseStudiesRSS({ url }: RequestEvent): Promise<Response> {
	try {
		const searchParams = new URL(url).searchParams
		const limit = parseInt(searchParams.get('limit') || '20')
		const industry = searchParams.get('industry') || undefined

		// Validate limit
		if (limit < 1 || limit > 100) {
			throw error(400, 'Limit must be between 1 and 100')
		}

		// Generate mock case studies
		let caseStudies = generateMockCaseStudies(limit)

		// Filter by industry if specified
		if (industry) {
			caseStudies = caseStudies.filter(study => study.industry.toLowerCase() === industry.toLowerCase())
		}

		// Sort by publish date (newest first)
		caseStudies.sort((a, b) => b.publishedAt.getTime() - a.publishedAt.getTime())

		// Generate RSS XML
		const siteUrl = 'https://webkitstudio.com'
		const feedUrl = `${siteUrl}/api/v1/rss/case-studies${industry ? `?industry=${industry}` : ''}`

		const rssXml = generateRSSXML(
			caseStudies,
			'WebKit Studio Case Studies',
			'Detailed case studies showcasing our successful projects and client success stories.',
			siteUrl + '/case-studies',
			feedUrl
		)

		return new Response(rssXml, {
			headers: {
				'Content-Type': 'application/rss+xml; charset=utf-8',
				'Cache-Control': 'public, max-age=3600' // Cache for 1 hour
			}
		})

	} catch (error) {
		return handleApiError(error)
	}
}

// GET /api/v1/rss/projects - RSS feed for projects
export async function getProjectsRSS({ url }: RequestEvent): Promise<Response> {
	try {
		const searchParams = new URL(url).searchParams
		const limit = parseInt(searchParams.get('limit') || '20')
		const technology = searchParams.get('technology') || undefined

		// Validate limit
		if (limit < 1 || limit > 100) {
			throw error(400, 'Limit must be between 1 and 100')
		}

		// Generate mock projects
		let projects = generateMockProjects(limit)

		// Filter by technology if specified
		if (technology) {
			projects = projects.filter(project =>
				project.technologies.some(tech => tech.toLowerCase() === technology.toLowerCase())
			)
		}

		// Sort by completion date (newest first)
		projects.sort((a, b) => b.completedAt.getTime() - a.completedAt.getTime())

		// Generate RSS XML
		const siteUrl = 'https://webkitstudio.com'
		const feedUrl = `${siteUrl}/api/v1/rss/projects${technology ? `?technology=${technology}` : ''}`

		const rssXml = generateRSSXML(
			projects,
			'WebKit Studio Projects',
			'Showcase of our latest projects and development work.',
			siteUrl + '/portfolio',
			feedUrl
		)

		return new Response(rssXml, {
			headers: {
				'Content-Type': 'application/rss+xml; charset=utf-8',
				'Cache-Control': 'public, max-age=3600' // Cache for 1 hour
			}
		})

	} catch (error) {
		return handleApiError(error)
	}
}