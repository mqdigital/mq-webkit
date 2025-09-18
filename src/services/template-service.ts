import { randomUUID } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync, copyFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { z } from 'zod';
import chalk from 'chalk';
import { execSync } from 'node:child_process';
import inquirer from 'inquirer';
import { ProjectConfig } from '../models/project-config.js';
import { TemplateConfig } from '../models/template-config.js';

/**
 * Service for managing project templates and initialization
 */
export class TemplateService {
	private readonly templateDir: string;
	private readonly templates: Map<string, TemplateConfig> = new Map();

	constructor() {
		this.templateDir = join(process.cwd(), 'templates');
		this.loadTemplates();
	}

	/**
	 * Load available templates
	 */
	private loadTemplates(): void {
		// Always load built-in templates
		this.templates.set('base', {
			id: '39f55975-9cd7-465e-bf45-641782ee19ab',
			name: 'Base WebKit Project',
			description: 'A basic WebKit project with SvelteKit, Daisy UI, and Tailwind CSS',
			version: '1.0.0',
			type: 'project',
			framework: 'sveltekit',
			dependencies: {
				production: [
					'@sveltejs/kit',
					'svelte',
					'tailwindcss',
					'daisyui',
					'@tailwindcss/typography'
				],
				development: [
					'@sveltejs/adapter-auto',
					'@sveltejs/adapter-cloudflare',
					'vite',
					'autoprefixer',
					'postcss',
					'svelte-check',
					'tslib',
					'typescript',
					'vitest'
				]
			},
			devServer: {
				port: 3000,
				host: 'localhost'
			},
			build: {
				outputDir: 'build',
				assetsDir: 'assets'
			},
			features: [
				'ssr',
				'tailwind',
				'daisyui',
				'typescript',
				'vitest'
			],
			created: new Date().toISOString(),
			updated: new Date().toISOString()
		});

		this.templates.set('cms', {
			id: '087a0689-9a81-4a7e-b26c-c20217f97e43',
			name: 'CMS WebKit Project',
			description: 'A WebKit project with Payload CMS integration',
			version: '1.0.0',
			type: 'project',
			framework: 'sveltekit',
			dependencies: {
				production: [
					'@sveltejs/kit',
					'svelte',
					'tailwindcss',
					'daisyui',
					'@tailwindcss/typography',
					'payload',
					'@payloadcms/db-sqlite',
					'@payloadcms/db-cloudflare-d1'
				],
				development: [
					'@sveltejs/adapter-auto',
					'@sveltejs/adapter-cloudflare',
					'vite',
					'autoprefixer',
					'postcss',
					'svelte-check',
					'tslib',
					'typescript',
					'vitest',
					'cross-env',
					'dotenv'
				]
			},
			devServer: {
				port: 3000,
				host: 'localhost'
			},
			build: {
				outputDir: 'build',
				assetsDir: 'assets'
			},
			features: [
				'ssr',
				'tailwind',
				'daisyui',
				'typescript',
				'vitest',
				'cms',
				'payload'
			],
			created: new Date().toISOString(),
			updated: new Date().toISOString()
		});

		this.templates.set('modern', {
			id: 'e4f8a7b2-9c1d-4e5f-8a9b-0c1d2e3f4a5b',
			name: 'Modern WebKit Project',
			description: 'A modern, feature-rich WebKit project with advanced components and layouts',
			version: '1.0.0',
			type: 'project',
			framework: 'sveltekit',
			dependencies: {
				production: [
					'@sveltejs/kit',
					'svelte',
					'tailwindcss',
					'daisyui',
					'@tailwindcss/typography',
					'@tailwindcss/forms',
					'@tailwindcss/aspect-ratio',
					'@fontsource-variable/inter',
					'lucide-svelte'
				],
				development: [
					'@sveltejs/adapter-auto',
					'@sveltejs/adapter-cloudflare',
					'vite',
					'autoprefixer',
					'postcss',
					'svelte-check',
					'tslib',
					'typescript',
					'vitest',
					'@playwright/test'
				]
			},
			devServer: {
				port: 3000,
				host: 'localhost'
			},
			build: {
				outputDir: 'build',
				assetsDir: 'assets'
			},
			features: [
				'ssr',
				'tailwind',
				'daisyui',
				'typescript',
				'vitest',
				'playwright',
				'modern-layouts',
				'accessibility',
				'performance'
			],
			created: new Date().toISOString(),
			updated: new Date().toISOString()
		});
	}

	/**
	 * Get available templates
	 */
	getTemplates(): TemplateConfig[] {
		return Array.from(this.templates.values());
	}

	/**
	 * Get template by name or ID
	 */
	getTemplate(nameOrId: string): TemplateConfig | undefined {
		// Try to find by name first
		const template = this.templates.get(nameOrId);
		if (template) {
			return template;
		}

		// If not found by name, try to find by ID
		for (const template of this.templates.values()) {
			if (template.id === nameOrId) {
				return template;
			}
		}

		return undefined;
	}

	/**
	 * Initialize a new project from template
	 */
	async initializeProject(
		projectName: string,
		templateName: string = 'base',
		options: {
			targetDir?: string;
			skipInstall?: boolean;
			skipGit?: boolean;
			force?: boolean;
		} = {}
	): Promise<ProjectConfig> {
		const template = this.getTemplate(templateName);
		if (!template) {
			throw new Error(`Template '${templateName}' not found`);
		}

		const targetDir = options.targetDir || process.cwd();
		const projectPath = join(targetDir, projectName);

		// Check if directory exists
		if (existsSync(projectPath) && !options.force) {
			throw new Error(`Directory ${projectPath} already exists. Use --force to overwrite.`);
		}

		console.log(chalk.blue(`🚀 Initializing WebKit project...`));
		console.log(chalk.cyan(`📁 Project: ${projectName}`));
		console.log(chalk.cyan(`📋 Template: ${template.name}`));
		console.log(chalk.cyan(`📍 Target: ${projectPath}`));

		// Use official SvelteKit create command
		console.log(chalk.blue('📦 Creating SvelteKit project...'));

		// Change to parent directory to create project
		const originalDir = process.cwd();
		process.chdir(targetDir);

		try {
			// Create SvelteKit project with minimal template and TypeScript
			const svCreateCmd = `bunx sv create ${projectName} --template minimal --types ts --no-install --no-add-ons`;
			execSync(svCreateCmd, { stdio: 'inherit' });

			// Change to project directory
			process.chdir(join(targetDir, projectName));

			// Install dependencies if not skipped
			if (!options.skipInstall) {
				console.log(chalk.blue('📦 Installing dependencies...'));
				execSync('bun install', { stdio: 'inherit' });
			}

			// Create webkit config
			const webkitConfig = this.createWebkitConfig(projectName, template);
			writeFileSync(join(targetDir, projectName, 'webkit.config.json'), JSON.stringify(webkitConfig, null, 2));

			// Theme setup workflow
			console.log(chalk.blue('🎨 Setting up theme...'));
			console.log(chalk.cyan('📋 Theme options:'));
			console.log(chalk.yellow('1. Generate custom theme using DaisyUI theme generator'));
			console.log(chalk.yellow('2. Use default theme'));
			console.log(chalk.yellow('3. Skip theme setup (configure later)'));

			const { themeChoice } = await inquirer.prompt([
				{
					type: 'list',
					name: 'themeChoice',
					message: 'What would you like to do for theming?',
					choices: [
						{ name: 'Generate custom theme (recommended)', value: 'custom' },
						{ name: 'Use default theme', value: 'default' },
						{ name: 'Skip for now', value: 'skip' }
					]
				}
			]);

			if (themeChoice === 'custom') {
				console.log(chalk.blue('🎨 We\'ll help you create a custom theme after project setup is complete.'));
				console.log(chalk.cyan('💡 Run these commands after setup:'));
				console.log(chalk.yellow(`1. cd ${projectName}`));
				console.log(chalk.yellow('2. webkit theme create'));
			} else if (themeChoice === 'default') {
				console.log(chalk.green('✅ Default theme will be applied.'));
			}

			// Add WebKit as a dependency
			console.log(chalk.blue('🔧 Adding WebKit package...'));
			try {
				execSync('bun add @webkit/cli', { stdio: 'inherit' });
				console.log(chalk.green('✅ WebKit package added successfully'));
			} catch (error) {
				console.log(chalk.yellow('⚠️  Could not install @webkit/cli from npm registry'));
				console.log(chalk.yellow('This is expected during development. To use WebKit locally:'));
				console.log(chalk.yellow(`1. cd ${projectName}`));
				console.log(chalk.yellow('2. bun add /path/to/webkit (local development)'));
			}

			// Initialize git if not skipped
			if (!options.skipGit) {
				try {
					execSync('git init', { stdio: 'ignore' });
					execSync('git add .', { stdio: 'ignore' });
					execSync('git commit -m "Initial commit: WebKit project setup"', { stdio: 'ignore' });
					console.log(chalk.green('✅ Git repository initialized'));
				} catch (error) {
					console.log(chalk.yellow('⚠️  Git initialization failed - you may need to initialize manually'));
				}
			}

		} finally {
			// Restore original working directory
			process.chdir(originalDir);
		}

		// Module suggestions
		console.log(chalk.blue('\n📦 Ready to add functionality?'));
		console.log(chalk.cyan('🔧 Available modules:'));
		console.log(chalk.yellow('• webkit module install blog    - Complete blog system'));
		console.log(chalk.yellow('• webkit module install contact  - Contact form with validation'));
		console.log(chalk.yellow('• webkit module install projects - Project portfolio'));
		console.log(chalk.yellow('• webkit module install case-studies - Case study system'));
		console.log(chalk.yellow('• webkit module install gallery  - Image gallery'));
		console.log(chalk.yellow('• webkit module install faq      - FAQ system'));
		console.log(chalk.cyan('\n💡 Run these commands to get started:'));
		console.log(chalk.yellow(`1. cd ${projectName}`));
		console.log(chalk.yellow('2. webkit module install <module-name>'));

		// Success message is handled by the init command
		return this.createWebkitConfig(projectName, template);
	}

	/**
	 * Create project directory structure
	 */
	private async createProjectStructure(projectPath: string, projectName: string, template: TemplateConfig): Promise<void> {
		const dirs = [
			'src',
			'src/lib',
			'src/lib/components',
			'src/routes',
			'src/styles',
			'tests',
			'docs'
		];

		if (template.features.includes('cms')) {
			dirs.push('src/payload', 'src/payload/collections', 'src/payload/globals');
		}

		for (const dir of dirs) {
			mkdirSync(join(projectPath, dir), { recursive: true });
		}
	}

	/**
	 * Create package.json
	 */
	private async createPackageJson(projectPath: string, projectName: string, template: TemplateConfig): Promise<void> {
		const packageJson = {
			name: projectName,
			version: '0.1.0',
			private: true,
			scripts: {
				dev: 'vite dev',
				build: 'vite build',
				preview: 'vite preview',
				test: 'vitest',
				lint: 'bun run format:check',
				'format:check': 'ultracite --check',
				'format:write': 'ultracite',
				typecheck: 'svelte-kit sync && svelte-check --tsconfig ./tsconfig.json'
			},
			devDependencies: {},
			dependencies: {},
			type: 'module'
		};

		// Add dependencies - manually mapped to avoid parsing issues
		if (template.dependencies.production) {
			template.dependencies.production.forEach(dep => {
				switch(dep.trim()) {
					case '@sveltejs/kit':
						packageJson.dependencies['@sveltejs/kit'] = '^2.0.0';
						break;
					case 'svelte':
						packageJson.dependencies['svelte'] = '^4.0.0';
						break;
					case 'tailwindcss':
						packageJson.dependencies['tailwindcss'] = '^3.3.0';
						break;
					case 'daisyui':
						packageJson.dependencies['daisyui'] = '^4.0.0';
						break;
					case '@tailwindcss/typography':
						packageJson.dependencies['@tailwindcss/typography'] = '^0.5.0';
						break;
					case 'payload':
						packageJson.dependencies['payload'] = '^3.0.0';
						break;
					case '@payloadcms/db-sqlite':
						packageJson.dependencies['@payloadcms/db-sqlite'] = '^3.0.0';
						break;
					case '@payloadcms/db-cloudflare-d1':
						packageJson.dependencies['@payloadcms/db-cloudflare-d1'] = '^3.0.0';
						break;
				}
			});
		}

		if (template.dependencies.development) {
			template.dependencies.development.forEach(dep => {
				switch(dep.trim()) {
					case '@sveltejs/adapter-auto':
						packageJson.devDependencies['@sveltejs/adapter-auto'] = '^2.0.0';
						break;
					case '@sveltejs/adapter-cloudflare':
						packageJson.devDependencies['@sveltejs/adapter-cloudflare'] = '^2.0.0';
						break;
					case 'vite':
						packageJson.devDependencies['vite'] = '^5.0.0';
						break;
					case 'autoprefixer':
						packageJson.devDependencies['autoprefixer'] = '^10.4.0';
						break;
					case 'postcss':
						packageJson.devDependencies['postcss'] = '^8.4.0';
						break;
					case 'svelte-check':
						packageJson.devDependencies['svelte-check'] = '^3.6.0';
						break;
					case 'tslib':
						packageJson.devDependencies['tslib'] = '^2.6.0';
						break;
					case 'typescript':
						packageJson.devDependencies['typescript'] = '^5.0.0';
						break;
					case 'vitest':
						packageJson.devDependencies['vitest'] = '^1.0.0';
						break;
					case 'cross-env':
						packageJson.devDependencies['cross-env'] = '^7.0.0';
						break;
					case 'dotenv':
						packageJson.devDependencies['dotenv'] = '^16.0.0';
						break;
				}
			});
		}

		writeFileSync(join(projectPath, 'package.json'), JSON.stringify(packageJson, null, 2));
	}

	/**
	 * Create configuration files
	 */
	private async createConfigFiles(projectPath: string, projectName: string, template: TemplateConfig): Promise<void> {
		// svelte.config.js
		const svelteConfig = `import adapter from '@sveltejs/adapter-${template.features.includes('cloudflare') ? 'cloudflare' : 'auto'}';

/** @type {import('@sveltejs/kit').Config} */
const config = {
	kit: {
		adapter: adapter(),
		alias: {
			'$lib': './src/lib'
		}
	}
};

export default config;
`;

		writeFileSync(join(projectPath, 'svelte.config.js'), svelteConfig);

		// vite.config.ts
		const viteConfig = `import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

export default defineConfig({
	plugins: [sveltekit()],
	server: {
		port: ${template.devServer.port},
		host: ${template.devServer.host}
	}
});
`;

		writeFileSync(join(projectPath, 'vite.config.ts'), viteConfig);

		// tailwind.config.js
		const tailwindConfig = `/** @type {import('tailwindcss').Config} */
export default {
	content: ['./src/**/*.{html,js,svelte,ts}'],
	theme: {
		extend: {
			colors: {
				primary: {
					50: '#eff6ff',
					500: '#3b82f6',
					600: '#2563eb',
					700: '#1d4ed8'
				}
			}
		}
	},
	daisyui: {
		themes: ['light', 'dark', 'cupcake', 'bumblebee', 'emerald', 'corporate', 'synthwave', 'retro', 'cyberpunk', 'valentine']
	}
};
`;

		writeFileSync(join(projectPath, 'tailwind.config.js'), tailwindConfig);

		// tsconfig.json
		const tsConfig = `{
	"extends": "./.svelte-kit/tsconfig.json",
	"compilerOptions": {
		"allowJs": true,
		"checkJs": true,
		"esModuleInterop": true,
		"forceConsistentCasingInFileNames": true,
		"resolveJsonModule": true,
		"skipLibCheck": true,
		"sourceMap": true,
		"strict": true,
		"moduleResolution": "node",
		"module": "ESNext",
		"target": "ES2020",
		"lib": ["ES2020", "DOM", "DOM.Iterable"],
		"types": ["vite/client"]
	}
}
`;

		writeFileSync(join(projectPath, 'tsconfig.json'), tsConfig);

		// .gitignore
		const gitignore = `node_modules
/.svelte-kit
/build
.DS_Store
.env
.env.local
.env.production
*.log
npm-debug.log*
yarn-debug.log*
yarn-error.log*
pnpm-debug.log*
vercel
*.tsbuildinfo
dist
dist-ssr
coverage
*.lcov
.nyc_output
`;

		writeFileSync(join(projectPath, '.gitignore'), gitignore);
	}

	/**
	 * Create basic source files
	 */
	private async createSourceFiles(projectPath: string, template: TemplateConfig): Promise<void> {
		// app.html
		const appHtml = `<!DOCTYPE html>
<html lang="en">
	<head>
		<meta charset="utf-8" />
		<link rel="icon" href="%sveltekit.assets%/favicon.png" />
		<meta name="viewport" content="width=device-width, initial-scale=1" />
		%sveltekit.head%
	</head>
	<body data-sveltekit-preload-data="hover">
		<div style="display: contents">%sveltekit.body%</div>
	</body>
</html>
`;

		writeFileSync(join(projectPath, 'src', 'app.html'), appHtml);

		// +layout.svelte
		const layoutSvelte = `<script>
	import '../app.css';
</script>

<svelte:head>
	<title>${template.name}</title>
	<meta name="description" content="${template.description}" />
</svelte:head>

<slot />
`;

		writeFileSync(join(projectPath, 'src', 'routes', '+layout.svelte'), layoutSvelte);

		// +page.svelte
		let pageSvelte: string;
		if (template.name === 'Modern WebKit Project') {
			pageSvelte = `<div class="min-h-screen bg-gradient-to-br from-base-200 via-base-100 to-base-200">
	<!-- Navigation -->
	<nav class="navbar bg-base-100 shadow-lg sticky top-0 z-50">
		<div class="navbar-start">
			<a class="btn btn-ghost text-xl">🚀 ${template.name}</a>
		</div>
		<div class="navbar-center">
			<div class="hidden md:flex">
				<a href="#features" class="btn btn-ghost">Features</a>
				<a href="#showcase" class="btn btn-ghost">Showcase</a>
				<a href="#pricing" class="btn btn-ghost">Pricing</a>
			</div>
		</div>
		<div class="navbar-end">
			<button class="btn btn-primary">Get Started</button>
		</div>
	</nav>

	<!-- Hero Section -->
	<section class="hero min-h-screen bg-base-100">
		<div class="hero-content text-center">
			<div class="max-w-4xl">
				<h1 class="text-5xl font-bold mb-6 bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
					Welcome to ${template.name}
				</h1>
				<p class="text-xl mb-8 text-base-content/80">
					${template.description}
				</p>
				<div class="flex flex-col sm:flex-row gap-4 justify-center">
					<button class="btn btn-primary btn-lg">Get Started</button>
					<button class="btn btn-outline btn-lg">View Demo</button>
				</div>
			</div>
		</div>
	</section>

	<!-- Features Section -->
	<section id="features" class="py-20 bg-base-200">
		<div class="container mx-auto px-4">
			<div class="text-center mb-12">
				<h2 class="text-4xl font-bold mb-4">Modern Features</h2>
				<p class="text-lg text-base-content/70">Everything you need for a professional website</p>
			</div>
			<div class="grid md:grid-cols-3 gap-8">
				<div class="card bg-base-100 shadow-xl hover:shadow-2xl transition-shadow">
					<div class="card-body">
						<div class="text-4xl mb-4">⚡</div>
						<h3 class="card-title">Lightning Fast</h3>
						<p class="text-base-content/70">Built with SvelteKit for optimal performance and SEO</p>
					</div>
				</div>
				<div class="card bg-base-100 shadow-xl hover:shadow-2xl transition-shadow">
					<div class="card-body">
						<div class="text-4xl mb-4">🎨</div>
						<h3 class="card-title">Beautiful Design</h3>
						<p class="text-base-content/70">Daisy UI components with customizable theming</p>
					</div>
				</div>
				<div class="card bg-base-100 shadow-xl hover:shadow-2xl transition-shadow">
					<div class="card-body">
						<div class="text-4xl mb-4">📱</div>
						<h3 class="card-title">Responsive</h3>
						<p class="text-base-content/70">Mobile-first design that works on all devices</p>
					</div>
				</div>
			</div>
		</div>
	</section>

	<!-- CTA Section -->
	<section class="py-20 bg-primary text-primary-content">
		<div class="container mx-auto px-4 text-center">
			<h2 class="text-4xl font-bold mb-4">Ready to Start?</h2>
			<p class="text-xl mb-8">Begin building your amazing website today</p>
			<button class="btn btn-secondary btn-lg">Get Started Now</button>
		</div>
	</section>
</div>
`;
		} else {
			pageSvelte = `<div class="min-h-screen bg-base-200">
	<div class="container mx-auto px-4 py-8">
		<div class="text-center">
			<h1 class="text-4xl font-bold mb-4 text-primary">Welcome to ${template.name}</h1>
			<p class="text-lg mb-8">${template.description}</p>
			<div class="card bg-base-100 shadow-xl max-w-md mx-auto">
				<div class="card-body">
					<h2 class="card-title">Getting Started</h2>
					<p>Your WebKit project is ready to go!</p>
					<div class="card-actions justify-end">
						<button class="btn btn-primary">Get Started</button>
					</div>
				</div>
			</div>
		</div>
	</div>
</div>
`;
		}

		writeFileSync(join(projectPath, 'src', 'routes', '+page.svelte'), pageSvelte);

		// app.css
		let appCss: string;
		if (template.name === 'Modern WebKit Project') {
			appCss = `@tailwind base;
@tailwind components;
@tailwind utilities;

/* Custom styles for modern template */
@layer base {
	html {
		scroll-behavior: smooth;
	}

	body {
		font-family: 'Inter Variable', sans-serif;
	}
}

@layer components {
	.hero-gradient {
		background: linear-gradient(135deg, theme('colors.primary') 0%, theme('colors.secondary') 100%);
	}

	.card-hover {
		@apply transition-all duration-300 hover:scale-105 hover:shadow-2xl;
	}

	.text-gradient {
		@apply bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent;
	}
}
`;
		} else {
			appCss = `@tailwind base;
@tailwind components;
@tailwind utilities;
`;
		}

		writeFileSync(join(projectPath, 'src', 'app.css'), appCss);

		// Create Payload CMS config if needed
		if (template.features.includes('cms')) {
			const payloadConfig = `import { buildConfig } from 'payload';
import { sqliteAdapter } from '@payloadcms/db-sqlite';
import path from 'path';

export default buildConfig({
	secret: process.env.PAYLOAD_SECRET || '',
	db: sqliteAdapter({
		client: {
			url: process.env.DATABASE_URL || 'file:./payload.db'
		}
	}),
	admin: {
		user: 'users'
	},
	collections: [
		{
			slug: 'pages',
			fields: [
				{
					name: 'title',
					type: 'text',
					required: true
				},
				{
					name: 'content',
					type: 'richText',
					required: true
				}
			]
		},
		{
			slug: 'users',
			fields: [
				{
					name: 'email',
					type: 'email',
					required: true
				},
				{
					name: 'password',
					type: 'text',
					required: true
				}
			]
		}
	]
});
`;

			writeFileSync(join(projectPath, 'src', 'payload', 'payload.config.ts'), payloadConfig);
		}
	}

	/**
	 * Create WebKit configuration
	 */
	private createWebkitConfig(projectName: string, template: TemplateConfig): ProjectConfig {
		return {
			id: randomUUID(),
			name: projectName,
			version: '0.1.0',
			template: template.id,
			createdAt: new Date().toISOString(),
			updatedAt: new Date().toISOString(),
			settings: {
				devServer: template.devServer,
				build: template.build,
				deploy: {
					provider: 'cloudflare',
					config: {}
				}
			},
			features: template.features,
			components: [],
			dependencies: template.dependencies,
			codeQuality: {
				linting: {
					tool: 'ultracite',
					config: {}
				},
				formatting: {
					tool: 'ultracite',
					config: {}
				},
				testing: {
					framework: 'vitest',
					config: {}
				}
			}
		};
	}
}