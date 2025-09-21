import { existsSync, mkdirSync, writeFileSync, readFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import type { SvelteKitTemplateConfig } from './types.js'

export class SvelteKitTemplateGenerator {
	constructor(private config: SvelteKitTemplateConfig) {}

	/**
	 * Generate a complete SvelteKit project structure
	 */
	async generateProject(projectName: string, options: {
		path?: string
		includeModules?: string[]
		theme?: 'light' | 'dark' | 'auto'
		analytics?: boolean
		pwa?: boolean
	} = {}): Promise<{ success: boolean; message: string; projectPath: string }> {
		const projectPath = options.path || join(process.cwd(), projectName)
		const includeModules = options.includeModules || ['blog', 'services', 'faq']

		try {
			// Create project directory
			if (!existsSync(projectPath)) {
				mkdirSync(projectPath, { recursive: true })
			}

			// Generate package.json
			await this.generatePackageJson(projectPath, projectName, options)

			// Generate SvelteKit configuration
			await this.generateSvelteConfig(projectPath)

			// Generate Tailwind configuration
			await this.generateTailwindConfig(projectPath)

			// Generate project structure
			await this.generateProjectStructure(projectPath, includeModules)

			// Generate layouts
			await this.generateLayouts(projectPath, options.theme || 'light')

			// Generate pages
			await this.generatePages(projectPath, includeModules)

			// Generate components
			await this.generateComponents(projectPath, includeModules)

			// Generate utilities
			await this.generateUtilities(projectPath)

			// Generate types
			await this.generateTypes(projectPath)

			// Generate hooks
			await this.generateHooks(projectPath, options)

			return {
				success: true,
				message: `SvelteKit project "${projectName}" generated successfully`,
				projectPath
			}
		} catch (error) {
			return {
				success: false,
				message: `Failed to generate SvelteKit project: ${error}`,
				projectPath
			}
		}
	}

	/**
	 * Generate package.json
	 */
	private async generatePackageJson(projectPath: string, projectName: string, options: any) {
		const packageJson = {
			name: projectName,
			version: "0.0.1",
			private: true,
			scripts: {
				dev: "vite dev",
				build: "vite build",
				preview: "vite preview",
				check: "svelte-kit sync && svelte-check --tsconfig ./tsconfig.json",
				"check:watch": "svelte-kit sync && svelte-check --tsconfig ./tsconfig.json --watch",
				lint: "prettier --check . && eslint .",
				format: "prettier --write .",
				"test:integration": "playwright test",
				"test:unit": "vitest"
			},
			devDependencies: {
				"@playwright/test": "^1.40.0",
				"@sveltejs/adapter-auto": "^3.0.0",
				"@sveltejs/adapter-static": "^3.0.0",
				"@sveltejs/kit": "^2.0.0",
				"@typescript-eslint/eslint-plugin": "^6.0.0",
				"@typescript-eslint/parser": "^6.0.0",
				"autoprefixer": "^10.4.16",
				"daisyui": "^4.4.19",
				"eslint": "^8.56.0",
				"eslint-config-prettier": "^9.1.0",
				"eslint-plugin-svelte": "^2.35.1",
				"postcss": "^8.4.32",
				"prettier": "^3.1.1",
				"prettier-plugin-svelte": "^3.1.2",
				"svelte": "^4.2.8",
				"svelte-check": "^3.6.0",
				"tailwindcss": "^3.3.6",
				"tslib": "^2.6.2",
				"typescript": "^5.3.0",
				"vite": "^5.0.0",
				"vitest": "^1.0.0"
			},
			dependencies: {
				"bits-ui": "^0.19.7",
				"lucide-svelte": "^0.321.0",
				"mode-watcher": "^0.1.2",
				"clsx": "^2.0.0",
				"tailwind-merge": "^2.2.0",
				"class-variance-authority": "^0.7.0"
			},
			type: "module",
			engines: {
				node: ">=18.0.0"
			}
		}

		writeFileSync(join(projectPath, 'package.json'), JSON.stringify(packageJson, null, 2))
	}

	/**
	 * Generate SvelteKit configuration
	 */
	private async generateSvelteConfig(projectPath: string) {
		const svelteConfig = `
import adapter from '@sveltejs/adapter-auto'
import { vitePreprocess } from '@sveltejs/kit/vite'

/** @type {import('@sveltejs/kit').Config} */
const config = {
	kit: {
		adapter: adapter(),
		alias: {
			'$/*': './src/lib/*',
			'$components/*': './src/lib/components/*',
			'$utils/*': './src/lib/utils/*'
		}
	},
	preprocess: vitePreprocess()
}

export default config
`

		writeFileSync(join(projectPath, 'svelte.config.js'), svelteConfig.trim())
	}

	/**
	 * Generate Tailwind configuration
	 */
	private async generateTailwindConfig(projectPath: string) {
		const tailwindConfig = `
import type { Config } from 'tailwindcss'

const config: Config = {
	darkMode: ['class'],
	content: [
		'./src/**/*.{html,js,svelte,ts}',
		'./node_modules/daisyui/dist/**/*.js'
	],
	theme: {
		extend: {
			fontFamily: {
				sans: ['Inter', 'system-ui', 'sans-serif']
			},
			colors: {
				border: 'hsl(var(--border))',
				input: 'hsl(var(--input))',
				ring: 'hsl(var(--ring))',
				background: 'hsl(var(--background))',
				foreground: 'hsl(var(--foreground))',
				primary: {
					DEFAULT: 'hsl(var(--primary))',
					foreground: 'hsl(var(--primary-foreground))'
				},
				secondary: {
					DEFAULT: 'hsl(var(--secondary))',
					foreground: 'hsl(var(--secondary-foreground))'
				},
				destructive: {
					DEFAULT: 'hsl(var(--destructive))',
					foreground: 'hsl(var(--destructive-foreground))'
				},
				muted: {
					DEFAULT: 'hsl(var(--muted))',
					foreground: 'hsl(var(--muted-foreground))'
				},
				accent: {
					DEFAULT: 'hsl(var(--accent))',
					foreground: 'hsl(var(--accent-foreground))'
				},
				popover: {
					DEFAULT: 'hsl(var(--popover))',
					foreground: 'hsl(var(--popover-foreground))'
				},
				card: {
					DEFAULT: 'hsl(var(--card))',
					foreground: 'hsl(var(--card-foreground))'
				}
			},
			borderRadius: {
				lg: 'var(--radius)',
				md: 'calc(var(--radius) - 2px)',
				sm: 'calc(var(--radius) - 4px)'
			},
			keyframes: {
				'accordion-down': {
					from: { height: '0' },
					to: { height: 'var(--radix-accordion-content-height)' }
				},
				'accordion-up': {
					from: { height: 'var(--radix-accordion-content-height)' },
					to: { height: '0' }
				}
			},
			animation: {
				'accordion-down': 'accordion-down 0.2s ease-out',
				'accordion-up': 'accordion-up 0.2s ease-out'
			}
		}
	},
	plugins: [require('daisyui')],
	daisyui: {
		themes: ['light', 'dark'],
		darkTheme: 'dark'
	}
}

export default config
`

		writeFileSync(join(projectPath, 'tailwind.config.ts'), tailwindConfig.trim())
	}

	/**
	 * Generate project structure
	 */
	private async generateProjectStructure(projectPath: string, includeModules: string[]) {
		const directories = [
			'src',
			'src/lib',
			'src/lib/components',
			'src/lib/components/ui',
			'src/lib/components/layout',
			'src/lib/components/modules',
			'src/lib/utils',
			'src/lib/types',
			'src/lib/hooks',
			'src/routes',
			'src/routes/(site)',
			'src/routes/(site)/blog',
			'src/routes/(site)/services',
			'src/routes/(site)/faq',
			'src/routes/(site)/api',
			'src/static',
			'src/static/images',
			'src/static/css',
			'tests'
		]

		directories.forEach(dir => {
			const dirPath = join(projectPath, dir)
			if (!existsSync(dirPath)) {
				mkdirSync(dirPath, { recursive: true })
			}
		})
	}

	/**
	 * Generate layouts
	 */
	private async generateLayouts(projectPath: string, theme: string) {
		// Root layout
		const rootLayout = `
<script lang="ts">
	import '../app.css'
	import { ModeWatcher } from 'mode-watcher'
	import { Toaster } from '$components/ui/toast'
	import { cn } from '$utils'
</script>

<svelte:head>
	<title>My Website</title>
	<meta name="description" content="Welcome to my website" />
	<meta name="viewport" content="width=device-width, initial-scale=1" />
	<link rel="icon" href="/favicon.png" />
	<link rel="preconnect" href="https://fonts.googleapis.com" />
	<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
	<link
		href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap"
		rel="stylesheet"
	/>
</svelte:head>

<ModeWatcher />
<div class="{cn('min-h-screen bg-background font-sans antialiased')}">
	<slot />
	<Toaster />
</div>
`

		writeFileSync(join(projectPath, 'src', 'routes', '+layout.svelte'), rootLayout.trim())

		// Site layout
		const siteLayout = `
<script lang="ts">
	import Header from '$components/layout/Header.svelte'
	import Footer from '$components/layout/Footer.svelte'
	import type { LayoutData } from './$types'

	export let data: LayoutData
</script>

<div class="flex min-h-screen flex-col">
	<Header {data} />
	<main class="flex-1">
		<slot />
	</main>
	<Footer />
</div>
`

		writeFileSync(join(projectPath, 'src', 'routes', '(site)', '+layout.svelte'), siteLayout.trim())
	}

	/**
	 * Generate pages
	 */
	private async generatePages(projectPath: string, includeModules: string[]) {
		// Home page
		const homePage = `
<script lang="ts">
	import Hero from '$components/layout/Hero.svelte'
	import Features from '$components/layout/Features.svelte'
	import CallToAction from '$components/layout/CallToAction.svelte'
</script>

<svelte:head>
	<title>Welcome to My Website</title>
	<meta name="description" content="Discover our amazing services and solutions" />
</svelte:head>

<Hero />
<Features />
<CallToAction />
`

		writeFileSync(join(projectPath, 'src', 'routes', '(site)', '+page.svelte'), homePage.trim())

		// Blog page
		if (includeModules.includes('blog')) {
			const blogPage = `
<script lang="ts">
	import BlogGrid from '$components/modules/blog/BlogGrid.svelte'
	import BlogSearch from '$components/modules/blog/BlogSearch.svelte'
	import type { PageServerLoad } from './$types'

	export let data: PageServerLoad
</script>

<svelte:head>
	<title>Blog - My Website</title>
	<meta name="description" content="Read our latest articles and insights" />
</svelte:head>

<div class="container mx-auto px-4 py-8">
	<div class="mb-8">
		<h1 class="text-4xl font-bold mb-4">Blog</h1>
		<p class="text-muted-foreground mb-6">Stay updated with our latest insights and articles</p>
		<BlogSearch />
	</div>

	<BlogGrid posts={data.posts} />
</div>
`

			writeFileSync(join(projectPath, 'src', 'routes', '(site)', 'blog', '+page.svelte'), blogPage.trim())
		}

		// Services page
		if (includeModules.includes('services')) {
			const servicesPage = `
<script lang="ts">
	import ServicesGrid from '$components/modules/services/ServicesGrid.svelte'
	import type { PageServerLoad } from './$types'

	export let data: PageServerLoad
</script>

<svelte:head>
	<title>Services - My Website</title>
	<meta name="description" content="Explore our comprehensive range of services" />
</svelte:head>

<div class="container mx-auto px-4 py-8">
	<div class="mb-8">
		<h1 class="text-4xl font-bold mb-4">Our Services</h1>
		<p class="text-muted-foreground mb-6">Professional solutions tailored to your needs</p>
	</div>

	<ServicesGrid services={data.services} />
</div>
`

			writeFileSync(join(projectPath, 'src', 'routes', '(site)', 'services', '+page.svelte'), servicesPage.trim())
		}

		// FAQ page
		if (includeModules.includes('faq')) {
			const faqPage = `
<script lang="ts">
	import FAQAccordion from '$components/modules/faq/FAQAccordion.svelte'
	import FAQSearch from '$components/modules/faq/FAQSearch.svelte'
	import type { PageServerLoad } from './$types'

	export let data: PageServerLoad
</script>

<svelte:head>
	<title>FAQ - My Website</title>
	<meta name="description" content="Find answers to frequently asked questions" />
</svelte:head>

<div class="container mx-auto px-4 py-8">
	<div class="mb-8">
		<h1 class="text-4xl font-bold mb-4">Frequently Asked Questions</h1>
		<p class="text-muted-foreground mb-6">Get answers to common questions about our services</p>
		<FAQSearch />
	</div>

	<FAQAccordion items={data.items} />
</div>
`

			writeFileSync(join(projectPath, 'src', 'routes', '(site)', 'faq', '+page.svelte'), faqPage.trim())
		}
	}

	/**
	 * Generate components
	 */
	private async generateComponents(projectPath: string, includeModules: string[]) {
		// Layout components
		await this.generateLayoutComponents(projectPath)

		// UI components
		await this.generateUIComponents(projectPath)

		// Module components
		await this.generateModuleComponents(projectPath, includeModules)
	}

	/**
	 * Generate layout components
	 */
	private async generateLayoutComponents(projectPath: string) {
		// Header
		const header = `
<script lang="ts">
	import * as NavigationMenu from 'bits-ui'
	import { Button } from '$components/ui/button'
	import { Menu, X, Moon, Sun } from 'lucide-svelte'
	import { mode, type Mode } from 'mode-watcher'
	import Logo from './Logo.svelte'

	export let data: any

	let isMenuOpen = false
	let isDarkMode = $state(false)

	// Initialize theme
	$effect(() => {
		isDarkMode = mode.get() === 'dark'
	})

	function toggleTheme() {
		const newMode: Mode = isDarkMode ? 'light' : 'dark'
		mode.set(newMode)
	}

	function toggleMenu() {
		isMenuOpen = !isMenuOpen
	}

	const navigation = [
		{ href: '/', label: 'Home' },
		{ href: '/services', label: 'Services' },
		{ href: '/blog', label: 'Blog' },
		{ href: '/faq', label: 'FAQ' },
		{ href: '/contact', label: 'Contact' }
	]
</script>

<header class="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
	<div class="container mx-auto px-4">
		<div class="flex h-16 items-center justify-between">
			<!-- Logo -->
			<a href="/" class="flex items-center space-x-2">
				<Logo />
				<span class="font-bold text-xl">My Website</span>
			</a>

			<!-- Desktop Navigation -->
			<nav class="hidden md:flex items-center space-x-6">
				{#each navigation as item}
					<a
						href={item.href}
						class="text-sm font-medium transition-colors hover:text-primary"
					>
						{item.label}
					</a>
				{/each}
			</nav>

			<!-- Mobile menu button -->
			<button
				on:click={toggleMenu}
				class="md:hidden p-2 rounded-md hover:bg-accent"
				aria-label="Toggle menu"
			>
				{#if isMenuOpen}
					<X class="h-5 w-5" />
				{:else}
					<Menu class="h-5 w-5" />
				{/if}
			</button>

			<!-- Theme toggle -->
			<Button
				variant="ghost"
				size="sm"
				on:click={toggleTheme}
				class="ml-4"
				aria-label="Toggle theme"
			>
				{#if isDarkMode}
					<Sun class="h-4 w-4" />
				{:else}
					<Moon class="h-4 w-4" />
				{/if}
			</Button>
		</div>
	</div>

	<!-- Mobile Navigation -->
	{#if isMenuOpen}
		<div class="md:hidden border-t bg-background">
			<nav class="container mx-auto px-4 py-4">
				<div class="flex flex-col space-y-2">
					{#each navigation as item}
						<a
							href={item.href}
							class="text-sm font-medium py-2 transition-colors hover:text-primary"
							on:click={() => isMenuOpen = false}
						>
							{item.label}
						</a>
					{/each}
				</div>
			</nav>
		</div>
	{/if}
</header>
`

		writeFileSync(join(projectPath, 'src', 'lib', 'components', 'layout', 'Header.svelte'), header.trim())

		// Footer
		const footer = `
<script lang="ts">
	import Logo from './Logo.svelte'
	import { Separator } from '$components/ui/separator'

	const navigation = [
		{ href: '/', label: 'Home' },
		{ href: '/services', label: 'Services' },
		{ href: '/blog', label: 'Blog' },
		{ href: '/faq', label: 'FAQ' },
		{ href: '/contact', label: 'Contact' }
	]

	const socialLinks = [
		{ href: 'https://twitter.com', label: 'Twitter', icon: 'twitter' },
		{ href: 'https://github.com', label: 'GitHub', icon: 'github' },
		{ href: 'https://linkedin.com', label: 'LinkedIn', icon: 'linkedin' }
	]
</script>

<footer class="border-t bg-background">
	<div class="container mx-auto px-4 py-12">
		<div class="grid grid-cols-1 md:grid-cols-4 gap-8">
			<!-- Logo and description -->
			<div class="col-span-1 md:col-span-2">
				<div class="flex items-center space-x-2 mb-4">
					<Logo />
					<span class="font-bold text-xl">My Website</span>
				</div>
				<p class="text-muted-foreground mb-4">
					Professional solutions and services tailored to your needs.
					We help businesses grow and succeed in the digital world.
				</p>
				<div class="flex space-x-4">
					{#each socialLinks as link}
						<a
							href={link.href}
							class="text-muted-foreground hover:text-foreground transition-colors"
							target="_blank"
							rel="noopener noreferrer"
							aria-label={link.label}
						>
							<svelte:component this={getIcon(link.icon)} class="h-5 w-5" />
						</a>
					{/each}
				</div>
			</div>

			<!-- Quick Links -->
			<div>
				<h3 class="font-semibold mb-4">Quick Links</h3>
				<ul class="space-y-2">
					{#each navigation as item}
						<li>
							<a
								href={item.href}
								class="text-muted-foreground hover:text-foreground transition-colors"
							>
								{item.label}
							</a>
						</li>
					{/each}
				</ul>
			</div>

			<!-- Contact Info -->
			<div>
				<h3 class="font-semibold mb-4">Contact</h3>
				<ul class="space-y-2 text-muted-foreground">
					<li>contact@mywebsite.com</li>
					<li>+1 (555) 123-4567</li>
					<li>123 Business Street</li>
					<li>City, State 12345</li>
				</ul>
			</div>
		</div>

		<Separator class="my-8" />

		<div class="flex flex-col md:flex-row justify-between items-center">
			<p class="text-muted-foreground text-sm">
				© {new Date().getFullYear()} My Website. All rights reserved.
			</p>
			<div class="flex space-x-4 text-sm text-muted-foreground">
				<a href="/privacy" class="hover:text-foreground transition-colors">Privacy Policy</a>
				<a href="/terms" class="hover:text-foreground transition-colors">Terms of Service</a>
			</div>
		</div>
	</div>
</footer>

<script lang="ts">
	function getIcon(name: string) {
		const icons = {
			twitter: Twitter,
			github: Github,
			linkedin: Linkedin
		}
		return icons[name as keyof typeof icons] || Twitter
	}
</script>
`

		writeFileSync(join(projectPath, 'src', 'lib', 'components', 'layout', 'Footer.svelte'), footer.trim())

		// Generate other layout components
		await this.generateOtherLayoutComponents(projectPath)
	}

	/**
	 * Generate other layout components
	 */
	private async generateOtherLayoutComponents(projectPath: string) {
		// Logo component
		const logo = `
<script lang="ts">
	import { cn } from '$utils'

	export let className: string = ''
</script>

<svg
	class={cn('h-8 w-8', className)}
	viewBox="0 0 24 24"
	fill="none"
	xmlns="http://www.w3.org/2000/svg"
>
	<circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="2" />
	<path d="M12 6V12L16 14" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
</svg>
`

		writeFileSync(join(projectPath, 'src', 'lib', 'components', 'layout', 'Logo.svelte'), logo.trim())

		// Hero component
		const hero = `
<script lang="ts">
	import { Button } from '$components/ui/button'
	import ArrowRight from 'lucide-svelte'
</script>

<section class="relative py-20 lg:py-32">
	<div class="container mx-auto px-4">
		<div class="text-center">
			<h1 class="text-4xl lg:text-6xl font-bold tracking-tight mb-6">
				Welcome to Our
				<span class="text-primary">Digital Solutions</span>
			</h1>
			<p class="text-xl text-muted-foreground max-w-2xl mx-auto mb-8">
				Professional services and innovative solutions to help your business thrive in the digital age.
				We combine expertise with cutting-edge technology.
			</p>
			<div class="flex flex-col sm:flex-row gap-4 justify-center">
				<Button size="lg" class="group">
					Get Started
					<ArrowRight class="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
				</Button>
				<Button variant="outline" size="lg">
					Learn More
				</Button>
			</div>
		</div>
	</div>
</section>
`

		writeFileSync(join(projectPath, 'src', 'lib', 'components', 'layout', 'Hero.svelte'), hero.trim())

		// Features component
		const features = `
<script lang="ts">
	const features = [
		{
			title: 'Professional Services',
			description: 'Expert solutions tailored to your specific business needs and goals.',
			icon: 'Settings'
		},
		{
			title: 'Cutting-edge Technology',
			description: 'Latest tools and technologies to keep you ahead of the competition.',
			icon: 'Rocket'
		},
		{
			title: '24/7 Support',
			description: 'Round-the-clock assistance to ensure your success.',
			icon: 'Headphones'
		}
	]
</script>

<section class="py-16 lg:py-24 bg-muted/50">
	<div class="container mx-auto px-4">
		<div class="text-center mb-12">
			<h2 class="text-3xl lg:text-4xl font-bold mb-4">Why Choose Us</h2>
			<p class="text-muted-foreground max-w-2xl mx-auto">
				We provide comprehensive solutions that drive results and exceed expectations.
			</p>
		</div>

		<div class="grid grid-cols-1 md:grid-cols-3 gap-8">
			{#each features as feature}
				<div class="text-center">
					<div class="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
						<svelte:component this={getIcon(feature.icon)} class="h-8 w-8 text-primary" />
					</div>
					<h3 class="text-xl font-semibold mb-2">{feature.title}</h3>
					<p class="text-muted-foreground">{feature.description}</p>
				</div>
			{/each}
		</div>
	</div>
</section>

<script lang="ts">
	function getIcon(name: string) {
		const icons = {
			Settings,
			Rocket,
			Headphones
		}
		return icons[name as keyof typeof icons] || Settings
	}
</script>
`

		writeFileSync(join(projectPath, 'src', 'lib', 'components', 'layout', 'Features.svelte'), features.trim())

		// CallToAction component
		const cta = `
<script lang="ts">
	import { Button } from '$components/ui/button'
</script>

<section class="py-16 lg:py-24">
	<div class="container mx-auto px-4">
		<div class="bg-primary text-primary-foreground rounded-lg p-8 md:p-12">
			<div class="text-center max-w-2xl mx-auto">
				<h2 class="text-3xl lg:text-4xl font-bold mb-4">Ready to Get Started?</h2>
				<p class="text-lg mb-8 opacity-90">
					Let's discuss how we can help your business grow and succeed with our professional services.
				</p>
				<Button size="lg" variant="secondary">
					Get Started Today
				</Button>
			</div>
		</div>
	</div>
</section>
`

		writeFileSync(join(projectPath, 'src', 'lib', 'components', 'layout', 'CallToAction.svelte'), cta.trim())
	}

	/**
	 * Generate UI components
	 */
	private async generateUIComponents(projectPath: string) {
		const uiComponents = [
			{ name: 'button', content: this.getButtonComponent() },
			{ name: 'card', content: this.getCardComponent() },
			{ name: 'input', content: this.getInputComponent() },
			{ name: 'separator', content: this.getSeparatorComponent() },
			{ name: 'toast', content: this.getToastComponent() }
		]

		for (const component of uiComponents) {
			const dirPath = join(projectPath, 'src', 'lib', 'components', 'ui')
			writeFileSync(join(dirPath, `${component.name}.svelte`), component.content)
		}
	}

	/**
	 * Generate module components
	 */
	private async generateModuleComponents(projectPath: string, includeModules: string[]) {
		// Blog components
		if (includeModules.includes('blog')) {
			await this.generateBlogComponents(projectPath)
		}

		// Services components
		if (includeModules.includes('services')) {
			await this.generateServicesComponents(projectPath)
		}

		// FAQ components
		if (includeModules.includes('faq')) {
			await this.generateFAQComponents(projectPath)
		}
	}

	/**
	 * Generate utilities
	 */
	private async generateUtilities(projectPath: string) {
		const utils = `
import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
	return twMerge(clsx(inputs))
}

export function formatDate(date: Date): string {
	return new Intl.DateTimeFormat('en-US', {
		year: 'numeric',
		month: 'long',
		day: 'numeric'
	}).format(date)
}

export function formatMoney(amount: number, currency: string = 'USD'): string {
	return new Intl.NumberFormat('en-US', {
		style: 'currency',
		currency
	}).format(amount)
}

export function slugify(text: string): string {
	return text
		.toLowerCase()
		.replace(/[^a-z0-9\\s-]/g, '')
		.replace(/\\s+/g, '-')
		.replace(/-+/g, '-')
		.trim()
}

export function truncate(text: string, length: number): string {
	if (text.length <= length) return text
	return text.slice(0, length) + '...'
}

export function debounce<T extends (...args: any[]) => any>(
	func: T,
	wait: number
): (...args: Parameters<T>) => void {
	let timeout: NodeJS.Timeout
	return (...args: Parameters<T>) => {
		clearTimeout(timeout)
		timeout = setTimeout(() => func(...args), wait)
	}
}
`

		writeFileSync(join(projectPath, 'src', 'lib', 'utils', 'index.ts'), utils.trim())
	}

	/**
	 * Generate types
	 */
	private async generateTypes(projectPath: string) {
		const types = `
export interface BlogPost {
	id: string
	title: string
	slug: string
	excerpt: string
	content: string
	author: string
	publishedAt: Date
	updatedAt: Date
	tags: string[]
	category?: string
	image?: string
}

export interface Service {
	id: string
	name: string
	slug: string
	description: string
	category: string
	features: string[]
	pricing: {
		name: string
		price: number
		currency: string
		billingCycle: 'one-time' | 'monthly' | 'yearly'
	}[]
	active: boolean
	featured: boolean
	order: number
	image?: string
}

export interface FAQItem {
	id: string
	question: string
	answer: string
	category?: string
	tags: string[]
	active: boolean
	featured: boolean
	order: number
	views: number
	helpful: number
	unhelpful: number
	publishedAt: Date
	updatedAt: Date
}

export interface NavigationItem {
	href: string
	label: string
	children?: NavigationItem[]
}

export interface SiteConfig {
	name: string
	description: string
	url: string
	ogImage: string
	links: {
		twitter?: string
		github?: string
		linkedin?: string
	}
}
`

		writeFileSync(join(projectPath, 'src', 'lib', 'types', 'index.ts'), types.trim())
	}

	/**
	 * Generate hooks
	 */
	private async generateHooks(projectPath: string, options: any) {
		// Mode watcher hook
		const modeHook = `
import { mode, type Mode } from 'mode-watcher'
import { derived, writable } from 'svelte/store'

export const theme = derived(mode, ($mode) => $mode)

export function toggleTheme() {
	const current = mode.get()
	const newMode: Mode = current === 'dark' ? 'light' : 'dark'
	mode.set(newMode)
}

export const prefersReducedMotion = writable(false)

if (typeof window !== 'undefined') {
	const mediaQuery = window.matchMedia('(prefers-reduced-motion: motion)')
	prefersReducedMotion.set(mediaQuery.matches)

	mediaQuery.addEventListener('change', (e) => {
		prefersReducedMotion.set(e.matches)
	})
}
`

		writeFileSync(join(projectPath, 'src', 'lib', 'hooks', 'theme.ts'), modeHook.trim())

		// Analytics hook (if enabled)
		if (options.analytics) {
			const analyticsHook = `
export function trackEvent(event: string, properties?: Record<string, any>) {
	if (typeof window !== 'undefined' && window.gtag) {
		window.gtag('event', event, properties)
	}
}

export function trackPageView(path: string) {
	if (typeof window !== 'undefined' && window.gtag) {
		window.gtag('config', 'GA_TRACKING_ID', {
			page_path: path
		})
	}
}
`

			writeFileSync(join(projectPath, 'src', 'lib', 'hooks', 'analytics.ts'), analyticsHook.trim())
		}
	}

	/**
	 * Generate blog components
	 */
	private async generateBlogComponents(projectPath: string) {
		const blogGrid = `
<script lang="ts">
	import type { BlogPost } from '$lib/types'
	import BlogCard from './BlogCard.svelte'

	export let posts: BlogPost[]
</script>

<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
	{#each posts as post}
		<BlogCard {post} />
	{/each}
</div>
`

		const blogCard = `
<script lang="ts">
	import type { BlogPost } from '$lib/types'
	import { formatDate } from '$utils'
	import { Card, CardContent, CardHeader } from '$components/ui/card'
	import { Badge } from '$components/ui/badge'
	import { Button } from '$components/ui/button'
	import ArrowRight from 'lucide-svelte'

	export let post: BlogPost
</script>

<Card class="h-full flex flex-col">
	<CardHeader class="pb-3">
		{#if post.image}
			<img
				src={post.image}
				alt={post.title}
				class="w-full h-48 object-cover rounded-lg"
			/>
		{/if}
		<div class="space-y-2">
			{#if post.category}
				<Badge variant="secondary">{post.category}</Badge>
			{/if}
			<h3 class="text-xl font-semibold line-clamp-2">
				<a href="/blog/{post.slug}" class="hover:text-primary transition-colors">
					{post.title}
				</a>
			</h3>
			<div class="flex items-center text-sm text-muted-foreground space-x-2">
				<span>{post.author}</span>
				<span>•</span>
				<span>{formatDate(post.publishedAt)}</span>
			</div>
		</div>
	</CardHeader>

	<CardContent class="flex-1 flex flex-col">
		<p class="text-muted-foreground mb-4 line-clamp-3">
			{post.excerpt}
		</p>

		{#if post.tags.length > 0}
			<div class="flex flex-wrap gap-1 mb-4">
				{#each post.tags as tag}
					<Badge variant="outline" class="text-xs">
						{tag}
					</Badge>
				{/each}
			</div>
		{/if}

		<div class="mt-auto">
			<Button variant="ghost" size="sm" class="group p-0 h-auto">
				Read more
				<ArrowRight class="ml-1 h-3 w-3 transition-transform group-hover:translate-x-1" />
			</Button>
		</div>
	</CardContent>
</Card>
`

		const blogSearch = `
<script lang="ts">
	import { Input } from '$components/ui/input'
	import { Search } from 'lucide-svelte'
	import { debounce } from '$utils'

	let searchQuery = $state('')
	let isLoading = $state(false)

	const debouncedSearch = debounce(async (query: string) => {
		isLoading = true
		// Implement search logic here
		isLoading = false
	}, 300)

	$effect(() => {
		if (searchQuery) {
			debouncedSearch(searchQuery)
		}
	})
</script>

<div class="relative max-w-md">
	<Search class="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
	<Input
		bind:value={searchQuery}
		placeholder="Search blog posts..."
		class="pl-10"
		disabled={isLoading}
	/>
	{#if isLoading}
		<div class="absolute right-3 top-1/2 transform -translate-y-1/2">
			<div class="animate-spin h-4 w-4 border-2 border-primary border-t-transparent rounded-full" />
		</div>
	{/if}
</div>
`

		const components = [
			{ name: 'BlogGrid', content: blogGrid },
			{ name: 'BlogCard', content: blogCard },
			{ name: 'BlogSearch', content: blogSearch }
		]

		for (const component of components) {
			const dirPath = join(projectPath, 'src', 'lib', 'components', 'modules', 'blog')
			writeFileSync(join(dirPath, `${component.name}.svelte`), component.content)
		}
	}

	/**
	 * Generate services components
	 */
	private async generateServicesComponents(projectPath: string) {
		const servicesGrid = `
<script lang="ts">
	import type { Service } from '$lib/types'
	import ServiceCard from './ServiceCard.svelte'

	export let services: Service[]
</script>

<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
	{#each services as service}
		<ServiceCard {service} />
	{/each}
</div>
`

		const serviceCard = `
<script lang="ts">
	import type { Service } from '$lib/types'
	import { Card, CardContent, CardHeader } from '$components/ui/card'
	import { Badge } from '$components/ui/badge'
	import { Button } from '$components/ui/button'
	import { formatMoney } from '$utils'

	export let service: Service
</script>

<Card class="h-full flex flex-col {service.featured ? 'border-primary' : ''}">
	{#if service.featured}
		<div class="absolute top-4 right-4">
			<Badge variant="default">Featured</Badge>
		</div>
	{/if}

	<CardHeader class="pb-3">
		{#if service.image}
			<img
				src={service.image}
				alt={service.name}
				class="w-full h-48 object-cover rounded-lg"
			/>
		{/if}
		<div class="space-y-2">
			<Badge variant="outline">{service.category}</Badge>
			<h3 class="text-xl font-semibold">{service.name}</h3>
		</div>
	</CardHeader>

	<CardContent class="flex-1 flex flex-col">
		<p class="text-muted-foreground mb-4">
			{service.description}
		</p>

		{#if service.features.length > 0}
			<div class="mb-4">
				<h4 class="font-medium mb-2">Features:</h4>
				<ul class="text-sm text-muted-foreground space-y-1">
					{#each service.features.slice(0, 3) as feature}
						<li class="flex items-center">
							<div class="w-1 h-1 bg-primary rounded-full mr-2" />
							{feature}
						</li>
					{/each}
					{#if service.features.length > 3}
						<li class="text-sm text-muted-foreground">
							+{service.features.length - 3} more features
						</li>
					{/if}
				</ul>
			</div>
		{/if}

		{#if service.pricing.length > 0}
			<div class="mb-4">
				<div class="text-lg font-semibold">
					Starting at {formatMoney(service.pricing[0].price)}
				</div>
			</div>
		{/if}

		<div class="mt-auto">
			<Button class="w-full">Learn More</Button>
		</div>
	</CardContent>
</Card>
`

		const components = [
			{ name: 'ServicesGrid', content: servicesGrid },
			{ name: 'ServiceCard', content: serviceCard }
		]

		for (const component of components) {
			const dirPath = join(projectPath, 'src', 'lib', 'components', 'modules', 'services')
			writeFileSync(join(dirPath, `${component.name}.svelte`), component.content)
		}
	}

	/**
	 * Generate FAQ components
	 */
	private async generateFAQComponents(projectPath: string) {
		const faqAccordion = `
<script lang="ts">
	import type { FAQItem } from '$lib/types'
	import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '$components/ui/accordion'
	import { Badge } from '$components/ui/badge'
	import { formatDate } from '$utils'

	export let items: FAQItem[]
	let openItems = $state<string[]>([])

	function toggleItem(id: string) {
		if (openItems.includes(id)) {
			openItems = openItems.filter(item => item !== id)
		} else {
			openItems = [...openItems, id]
		}
	}
</script>

<div class="space-y-4">
	{#each items as item (item.id)}
		<div class="border rounded-lg">
			<button
				on:click={() => toggleItem(item.id)}
				class="w-full p-6 text-left flex items-center justify-between hover:bg-muted/50 transition-colors"
				aria-expanded={openItems.includes(item.id)}
			>
				<div class="flex-1">
					<div class="flex items-center gap-2 mb-2">
						<h3 class="font-semibold">{item.question}</h3>
						{#if item.featured}
							<Badge variant="default">Featured</Badge>
						{/if}
					</div>
					{#if item.category}
						<Badge variant="outline" class="text-xs">{item.category}</Badge>
					{/if}
				</div>
				<div class="ml-4">
					{openItems.includes(item.id) ? (
						<div class="w-5 h-5" />
					) : (
						<div class="w-5 h-5" />
					)}
				</div>
			</button>

			{#if openItems.includes(item.id)}
				<div class="px-6 pb-6">
					<div class="text-muted-foreground mb-4">
						{@html item.answer}
					</div>

					{#if item.tags.length > 0}
						<div class="flex flex-wrap gap-1 mb-4">
							{#each item.tags as tag}
								<Badge variant="outline" class="text-xs">
									{tag}
								</Badge>
							{/each}
						</div>
					{/if}

					<div class="flex items-center justify-between text-sm text-muted-foreground">
						<div class="flex items-center gap-4">
							span>{item.views} views</span>
							<span>{item.helpful} helpful</span>
						</div>
						<span>Updated {formatDate(item.updatedAt)}</span>
					</div>
				</div>
			{/if}
		</div>
	{/each}
</div>
`

		const faqSearch = `
<script lang="ts">
	import { Input } from '$components/ui/input'
	import { Search, Filter } from 'lucide-svelte'
	import { debounce } from '$utils'

	let searchQuery = $state('')
	let selectedCategory = $state('')
	let isLoading = $state(false)

	const debouncedSearch = debounce(async (query: string) => {
		isLoading = true
		// Implement search logic here
		isLoading = false
	}, 300)

	$effect(() => {
		if (searchQuery) {
			debouncedSearch(searchQuery)
		}
	})
</script>

<div class="space-y-4">
	<div class="relative max-w-md">
		<Search class="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
		<Input
			bind:value={searchQuery}
			placeholder="Search FAQs..."
			class="pl-10"
			disabled={isLoading}
		/>
		{#if isLoading}
			<div class="absolute right-3 top-1/2 transform -translate-y-1/2">
				<div class="animate-spin h-4 w-4 border-2 border-primary border-t-transparent rounded-full" />
			</div>
		{/if}
	</div>

	<div class="flex items-center gap-2">
		<Filter class="h-4 w-4 text-muted-foreground" />
		<select
			bind:value={selectedCategory}
			class="px-3 py-2 border rounded-md bg-background"
		>
			<option value="">All Categories</option>
			<!-- Categories will be populated dynamically -->
		</select>
	</div>
</div>
`

		const components = [
			{ name: 'FAQAccordion', content: faqAccordion },
			{ name: 'FAQSearch', content: faqSearch }
		]

		for (const component of component) {
			const dirPath = join(projectPath, 'src', 'lib', 'components', 'modules', 'faq')
			writeFileSync(join(dirPath, `${component.name}.svelte`), component.content)
		}
	}

	// UI Component templates
	private getButtonComponent() {
		return `
<script lang="ts">
	import { cn } from '$utils'

	type ButtonVariant = 'default' | 'destructive' | 'outline' | 'secondary' | 'ghost' | 'link'
	type ButtonSize = 'sm' | 'md' | 'lg'

	export let variant: ButtonVariant = 'default'
	export let size: ButtonSize = 'md'
	export let disabled: boolean = false
	export let className: string = ''

	const baseClasses = 'inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none ring-offset-background'

	const variantClasses = {
		default: 'bg-primary text-primary-foreground hover:bg-primary/90',
		destructive: 'bg-destructive text-destructive-foreground hover:bg-destructive/90',
		outline: 'border border-input bg-background hover:bg-accent hover:text-accent-foreground',
		secondary: 'bg-secondary text-secondary-foreground hover:bg-secondary/80',
		ghost: 'hover:bg-accent hover:text-accent-foreground',
		link: 'underline-offset-4 hover:underline text-primary'
	}

	const sizeClasses = {
		sm: 'h-9 px-3 rounded-md text-xs',
		md: 'h-10 py-2 px-4',
		lg: 'h-11 px-8 rounded-md text-base'
	}

	const buttonClasses = cn(
		baseClasses,
		variantClasses[variant],
		sizeClasses[size],
		className
	)
</script>

<button
	{disabled}
	class={buttonClasses}
	{...$$restProps}
>
	<slot />
</button>
`
	}

	private getCardComponent() {
		return `
<script lang="ts">
	import { cn } from '$utils'

	export let className: string = ''

	const cardClasses = cn('rounded-lg border bg-card text-card-foreground shadow-sm', className)
</script>

<div class={cardClasses} {...$$restProps}>
	<slot />
</div>

<script lang="ts">
	export let className: string = ''
	const headerClasses = cn('flex flex-col space-y-1.5 p-6', className)
</script>

<div class={headerClasses} {...$$restProps}>
	<slot />
</div>

<script lang="ts">
	export let className: string = ''
	const contentClasses = cn('p-6 pt-0', className)
</script>

<div class={contentClasses} {...$$restProps}>
	<slot />
</div>
`
	}

	private getInputComponent() {
		return `
<script lang="ts">
	import { cn } from '$utils'

	export let type: string = 'text'
	export let placeholder: string = ''
	export let value: string = ''
	export let disabled: boolean = false
	export let className: string = ''

	const inputClasses = cn(
		'flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50',
		className
	)
</script>

<input
	{type}
	{placeholder}
	bind:value
	{disabled}
	class={inputClasses}
	{...$$restProps}
/>
`
	}

	private getSeparatorComponent() {
		return `
<script lang="ts">
	import { cn } from '$utils'

	export let orientation: 'horizontal' | 'vertical' = 'horizontal'
	export let decorative: boolean = true
	export let className: string = ''

	const separatorClasses = cn(
		'shrink-0 bg-border',
		orientation === 'horizontal' ? 'h-[1px] w-full' : 'h-full w-[1px]',
		className
	)
</script>

<div
	role={decorative ? 'none' : 'separator'}
	aria-orientation={orientation}
	class={separatorClasses}
	{...$$restProps}
/>
`
	}

	private getToastComponent() {
		return `
<script lang="ts">
	import { cn } from '$utils'

	export let className: string = ''

	const toastClasses = cn(
		'group pointer-events-auto relative flex w-full items-center justify-between space-x-4 overflow-hidden rounded-md border p-6 pr-8 shadow-lg transition-all data-[swipe=cancel]:translate-x-0 data-[swipe=end]:translate-x-[var(--radix-toast-swipe-end-x)] data-[swipe=move]:translate-x-[var(--radix-toast-swipe-move-x)] data-[swipe=move]:transition-none data-[state=open]:animate-in data-[state=closed]:animate-out data-[swipe=end]:animate-out data-[state=closed]:fade-out-80 data-[state=closed]:slide-out-to-right-full data-[state=open]:slide-in-from-top-full data-[state=open]:sm:slide-in-from-bottom-full',
		className
	)
</script>

<div class={toastClasses} {...$$restProps}>
	<slot />
</div>
`
	}
}