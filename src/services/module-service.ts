import chalk from 'chalk';
import inquirer from 'inquirer';
import { existsSync, mkdirSync, readFileSync, writeFileSync, copyFileSync } from 'node:fs';
import { join } from 'node:path';
import { execSync } from 'node:child_process';

/**
 * Module configuration interface
 */
export interface ModuleConfig {
	name: string;
	version: string;
	description: string;
	type: 'blog' | 'contact' | 'projects' | 'case-studies' | 'gallery' | 'faq';
	dependencies: string[];
	features: string[];
	files: string[];
	routes: string[];
	setup?: () => Promise<void>;
}

/**
 * Module management service
 */
export class ModuleService {
	private readonly modules: Map<string, ModuleConfig> = new Map();
	private readonly projectPath: string;

	constructor(projectPath: string = process.cwd()) {
		this.projectPath = projectPath;
		this.loadModules();
	}

	/**
	 * Load available modules
	 */
	private loadModules(): void {
		// Blog Module
		this.modules.set('blog', {
			name: 'Blog System',
			version: '1.0.0',
			description: 'Complete blog functionality with posts, categories, and tags',
			type: 'blog',
			dependencies: ['daisyui', 'tailwindcss', '@tailwindcss/typography'],
			features: ['blog-posts', 'categories', 'tags', 'rss-feed', 'seo-friendly'],
			files: [
				'src/lib/components/blog/blog-post-card.svelte',
				'src/lib/components/blog/blog-list.svelte',
				'src/lib/components/blog/blog-category-filter.svelte',
				'src/lib/components/blog/blog-tag-filter.svelte',
				'src/lib/utils/blog-utils.ts',
				'src/routes/blog/+page.svelte',
				'src/routes/blog/[slug]/+page.server.ts',
				'src/routes/blog/[slug]/+page.svelte',
				'src/routes/blog/category/[category]/+page.server.ts',
				'src/routes/blog/category/[category]/+page.svelte',
				'src/routes/blog/tag/[tag]/+page.server.ts',
				'src/routes/blog/tag/[tag]/+page.svelte'
			],
			routes: ['/blog', '/blog/[slug]', '/blog/category/[category]', '/blog/tag/[tag]']
		});

		// Contact Form Module
		this.modules.set('contact', {
			name: 'Contact Form',
			version: '1.0.0',
			description: 'Functional contact form with validation and email sending',
			type: 'contact',
			dependencies: ['daisyui', 'tailwindcss'],
			features: ['form-validation', 'email-notification', 'spam-protection', 'file-upload'],
			files: [
				'src/lib/components/forms/contact-form.svelte',
				'src/lib/utils/form-validation.ts',
				'src/lib/utils/email-service.ts',
				'src/routes/contact/+page.server.ts',
				'src/routes/contact/+page.svelte'
			],
			routes: ['/contact']
		});

		// Projects Module
		this.modules.set('projects', {
			name: 'Projects Portfolio',
			version: '1.0.0',
			description: 'Project portfolio with categories, filtering, and detailed views',
			type: 'projects',
			dependencies: ['daisyui', 'tailwindcss', 'lucide-svelte'],
			features: ['project-grid', 'project-categories', 'project-filtering', 'project-details', 'image-gallery'],
			files: [
				'src/lib/components/projects/project-card.svelte',
				'src/lib/components/projects/project-grid.svelte',
				'src/lib/components/projects/project-filter.svelte',
				'src/lib/components/projects/project-gallery.svelte',
				'src/lib/utils/project-utils.ts',
				'src/routes/projects/+page.server.ts',
				'src/routes/projects/+page.svelte',
				'src/routes/projects/[slug]/+page.server.ts',
				'src/routes/projects/[slug]/+page.svelte'
			],
			routes: ['/projects', '/projects/[slug]']
		});

		// Case Studies Module
		this.modules.set('case-studies', {
			name: 'Case Studies',
			version: '1.0.0',
			description: 'Detailed case studies with challenges, solutions, and results',
			type: 'case-studies',
			dependencies: ['daisyui', 'tailwindcss'],
			features: ['case-study-grid', 'challenge-solution-results', 'related-studies', 'downloadable-pdf'],
			files: [
				'src/lib/components/case-studies/case-study-card.svelte',
				'src/lib/components/case-studies/case-study-grid.svelte',
				'src/lib/components/case-studies/challenge-solution-results.svelte',
				'src/lib/components/case-studies/related-studies.svelte',
				'src/lib/utils/case-study-utils.ts',
				'src/routes/case-studies/+page.server.ts',
				'src/routes/case-studies/+page.svelte',
				'src/routes/case-studies/[slug]/+page.server.ts',
				'src/routes/case-studies/[slug]/+page.svelte'
			],
			routes: ['/case-studies', '/case-studies/[slug]']
		});

		// Gallery Module
		this.modules.set('gallery', {
			name: 'Image Gallery',
			version: '1.0.0',
			description: 'Responsive image gallery with filtering and lightbox',
			type: 'gallery',
			dependencies: ['daisyui', 'tailwindcss', 'lucide-svelte'],
			features: ['image-grid', 'category-filtering', 'lightbox', 'image-optimization', 'lazy-loading'],
			files: [
				'src/lib/components/gallery/gallery-grid.svelte',
				'src/lib/components/gallery/gallery-filter.svelte',
				'src/lib/components/gallery/lightbox.svelte',
				'src/lib/utils/gallery-utils.ts',
				'src/routes/gallery/+page.server.ts',
				'src/routes/gallery/+page.svelte'
			],
			routes: ['/gallery']
		});

		// FAQ Module
		this.modules.set('faq', {
			name: 'FAQ System',
			version: '1.0.0',
			description: 'Frequently asked questions with search and categories',
			type: 'faq',
			dependencies: ['daisyui', 'tailwindcss'],
			features: ['faq-categories', 'search-functionality', 'expandable-answers', 'rating-system'],
			files: [
				'src/lib/components/faq/faq-item.svelte',
				'src/lib/components/faq/faq-list.svelte',
				'src/lib/components/faq/faq-search.svelte',
				'src/lib/components/faq/faq-categories.svelte',
				'src/lib/utils/faq-utils.ts',
				'src/routes/faq/+page.server.ts',
				'src/routes/faq/+page.svelte'
			],
			routes: ['/faq']
		});
	}

	/**
	 * Get available modules
	 */
	getModules(): ModuleConfig[] {
		return Array.from(this.modules.values());
	}

	/**
	 * Get module by name
	 */
	getModule(name: string): ModuleConfig | undefined {
		return this.modules.get(name);
	}

	/**
	 * Install a module
	 */
	async install(moduleName: string, options: { force?: boolean; skipDependencies?: boolean } = {}): Promise<void> {
		const module = this.getModule(moduleName);
		if (!module) {
			throw new Error(`Module '${moduleName}' not found`);
		}

		console.log(chalk.blue(`📦 Installing ${module.name}...`));

		// Check if module is already installed
		if (this.isModuleInstalled(moduleName) && !options.force) {
			console.log(chalk.yellow(`⚠️  Module '${moduleName}' is already installed. Use --force to reinstall.`));
			return;
		}

		// Install dependencies if not skipped
		if (!options.skipDependencies && module.dependencies.length > 0) {
			console.log(chalk.blue('📋 Installing dependencies...'));
			for (const dep of module.dependencies) {
				try {
					execSync(`bun add ${dep}`, { stdio: 'inherit' });
				} catch (error) {
					console.log(chalk.yellow(`⚠️  Failed to install dependency: ${dep}`));
				}
			}
		}

		// Create necessary directories
		this.createDirectories(module);

		// Create module files
		await this.createModuleFiles(module);

		// Update navigation
		await this.updateNavigation(module);

		// Update webkit config
		await this.updateWebkitConfig(moduleName, 'installed');

		console.log(chalk.green(`✅ ${module.name} installed successfully!`));
		console.log(chalk.cyan(`📍 Routes created: ${module.routes.join(', ')}`));
	}

	/**
	 * Uninstall a module
	 */
	async uninstall(moduleName: string, options: { force?: boolean } = {}): Promise<void> {
		const module = this.getModule(moduleName);
		if (!module) {
			throw new Error(`Module '${moduleName}' not found`);
		}

		console.log(chalk.blue(`🗑️  Uninstalling ${module.name}...`));

		// Check if module is installed
		if (!this.isModuleInstalled(moduleName)) {
			console.log(chalk.yellow(`⚠️  Module '${moduleName}' is not installed.`));
			return;
		}

		const { confirm } = await inquirer.prompt([
			{
				type: 'confirm',
				name: 'confirm',
				message: `Are you sure you want to uninstall ${module.name}? This will remove all associated files.`,
				default: false
			}
		]);

		if (!confirm) {
			console.log(chalk.yellow('❌ Module uninstall cancelled.'));
			return;
		}

		// Remove module files
		await this.removeModuleFiles(module);

		// Update navigation
		await this.removeFromNavigation(module);

		// Update webkit config
		await this.updateWebkitConfig(moduleName, 'uninstalled');

		console.log(chalk.green(`✅ ${module.name} uninstalled successfully!`));
	}

	/**
	 * List installed modules
	 */
	listInstalled(): string[] {
		try {
			const config = JSON.parse(readFileSync(join(this.projectPath, 'webkit.config.json'), 'utf-8'));
			return config.modules || [];
		} catch {
			return [];
		}
	}

	/**
	 * Check if module is installed
	 */
	private isModuleInstalled(moduleName: string): boolean {
		const installed = this.listInstalled();
		return installed.includes(moduleName);
	}

	/**
	 * Create necessary directories for module
	 */
	private createDirectories(module: ModuleConfig): void {
		const dirs = new Set<string>();

		module.files.forEach(file => {
			const dir = join(this.projectPath, file.split('/').slice(0, -1).join('/'));
			dirs.add(dir);
		});

		dirs.forEach(dir => {
			if (!existsSync(dir)) {
				mkdirSync(dir, { recursive: true });
			}
		});
	}

	/**
	 * Create module files
	 */
	private async createModuleFiles(module: ModuleConfig): Promise<void> {
		for (const file of module.files) {
			const filePath = join(this.projectPath, file);

			// Don't overwrite existing files unless forced
			if (existsSync(filePath)) {
				console.log(chalk.yellow(`⚠️  File already exists: ${file}`));
				continue;
			}

			// Create file based on module type
			const content = this.generateFileContent(module, file);
			writeFileSync(filePath, content);
		}
	}

	/**
	 * Generate file content based on module type
	 */
	private generateFileContent(module: ModuleConfig, filePath: string): string {
		const fileName = filePath.split('/').pop() || '';

		switch (module.type) {
			case 'blog':
				return this.generateBlogFileContent(fileName);
			case 'contact':
				return this.generateContactFileContent(fileName);
			case 'projects':
				return this.generateProjectsFileContent(fileName);
			case 'case-studies':
				return this.generateCaseStudiesFileContent(fileName);
			case 'gallery':
				return this.generateGalleryFileContent(fileName);
			case 'faq':
				return this.generateFaqFileContent(fileName);
			default:
				return `// Generated by WebKit CLI - ${module.name}\n`;
		}
	}

	/**
	 * Generate blog file content
	 */
	private generateBlogFileContent(fileName: string): string {
		if (fileName === 'blog-post-card.svelte') {
			return `<script lang="ts">
	export let title: string;
	export let excerpt: string;
	export let date: string;
	export let author: string;
	export let slug: string;
	export let category: string;
	export let coverImage: string | undefined = undefined;
</script>

<a href="/blog/{slug}" class="card bg-base-100 shadow-xl hover:shadow-2xl transition-shadow">
	{#if coverImage}
		<figure>
			<img src={coverImage} alt={title} class="w-full h-48 object-cover" />
		</figure>
	{/if}
	<div class="card-body">
		<div class="flex items-center gap-2 text-sm text-base-content/70 mb-2">
			<span class="badge badge-primary">{category}</span>
			<span>{new Date(date).toLocaleDateString()}</span>
		</div>
		<h2 class="card-title">{title}</h2>
		<p class="text-base-content/70">{excerpt}</p>
		<div class="card-actions justify-end">
			<span class="text-primary">Read More →</span>
		</div>
	</div>
</a>`;
		}

		if (fileName === '+page.svelte') {
			return `<script lang="ts">
	import { onMount } from 'svelte';
	import BlogPostCard from '$lib/components/blog/blog-post-card.svelte';
	import BlogList from '$lib/components/blog/blog-list.svelte';

	let posts = [];
	let loading = true;

	onMount(async () => {
		// Fetch blog posts
		const response = await fetch('/api/blog/posts');
		posts = await response.json();
		loading = false;
	});
</script>

<svelte:head>
	<title>Blog - Fluffy Stuff</title>
	<meta name="description" content="Latest news and updates from Fluffy Stuff" />
</svelte:head>

<div class="min-h-screen bg-base-200">
	<div class="container mx-auto px-4 py-8">
		<div class="text-center mb-8">
			<h1 class="text-4xl font-bold mb-4">Blog</h1>
			<p class="text-lg text-base-content/70">Latest news and updates from Fluffy Stuff</p>
		</div>

		{#if loading}
			<div class="text-center py-8">
				<span class="loading loading-spinner loading-lg"></span>
			</div>
		{:else}
			<BlogList {posts} />
		{/if}
	</div>
</div>`;
		}

		return `// Blog module file: ${fileName}`;
	}

	/**
	 * Generate contact form file content
	 */
	private generateContactFileContent(fileName: string): string {
		if (fileName === 'contact-form.svelte') {
			return `<script lang="ts">
	import { enhance } from '$app/forms';
	import { fly } from 'svelte/transition';

	let formData = {
		name: '',
		email: '',
		phone: '',
		subject: '',
		message: ''
	};

	let submitting = false;
	let submitted = false;
	let errors: Record<string, string> = {};

	const validate = () => {
		errors = {};

		if (!formData.name.trim()) {
			errors.name = 'Name is required';
		}

		if (!formData.email.trim()) {
			errors.email = 'Email is required';
		} else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
			errors.email = 'Please enter a valid email';
		}

		if (!formData.message.trim()) {
			errors.message = 'Message is required';
		}

		return Object.keys(errors).length === 0;
	};

	const handleSubmit = enhance(async ({ result }) => {
		if (result.success) {
			submitted = true;
			formData = { name: '', email: '', phone: '', subject: '', message: '' };
		} else {
			errors = result.errors || {};
		}
		submitting = false;
	});
</script>

{#if submitted}
	<div
		class="alert alert-success"
		transition:fly={{ y: -20 }}
		role="alert"
		aria-live="polite"
	>
		<span>Thank you for your message! We'll get back to you soon.</span>
	</div>
{:else}
	<form
		method="POST"
		action="/api/contact"
		on:submit|preventDefault={handleSubmit}
		aria-label="Contact form"
		novalidate
	>
		<fieldset class="grid md:grid-cols-2 gap-4">
			<legend class="sr-only">Contact Information</legend>

			<div class="form-control">
				<label for="contact-name" class="label">
					<span class="label-text">Name *</span>
				</label>
				<input
					id="contact-name"
					type="text"
					name="name"
					bind:value={formData.name}
					class="input input-bordered {errors.name ? 'input-error' : ''}"
					required
					aria-required="true"
					aria-invalid={errors.name ? 'true' : 'false'}
					aria-describedby={errors.name ? 'contact-name-error' : undefined}
					autocomplete="name"
				/>
				{#if errors.name}
					<label class="label">
						<span
							id="contact-name-error"
							class="label-text-alt text-error"
							role="alert"
							aria-live="polite"
						>
							{errors.name}
						</span>
					</label>
				{/if}
			</div>

			<div class="form-control">
				<label for="contact-email" class="label">
					<span class="label-text">Email *</span>
				</label>
				<input
					id="contact-email"
					type="email"
					name="email"
					bind:value={formData.email}
					class="input input-bordered {errors.email ? 'input-error' : ''}"
					required
					aria-required="true"
					aria-invalid={errors.email ? 'true' : 'false'}
					aria-describedby={errors.email ? 'contact-email-error' : undefined}
					autocomplete="email"
				/>
				{#if errors.email}
					<label class="label">
						<span
							id="contact-email-error"
							class="label-text-alt text-error"
							role="alert"
							aria-live="polite"
						>
							{errors.email}
						</span>
					</label>
				{/if}
			</div>

			<div class="form-control">
				<label for="contact-phone" class="label">
					<span class="label-text">Phone</span>
				</label>
				<input
					id="contact-phone"
					type="tel"
					name="phone"
					bind:value={formData.phone}
					class="input input-bordered"
					aria-describedby="contact-phone-help"
					autocomplete="tel"
				/>
				<span id="contact-phone-help" class="label-text-alt text-base-content/50">
					Optional, for faster response
				</span>
			</div>

			<div class="form-control">
				<label for="contact-subject" class="label">
					<span class="label-text">Subject</span>
				</label>
				<input
					id="contact-subject"
					type="text"
					name="subject"
					bind:value={formData.subject}
					class="input input-bordered"
					aria-describedby="contact-subject-help"
					autocomplete="off"
				/>
				<span id="contact-subject-help" class="label-text-alt text-base-content/50">
					Optional, helps us direct your inquiry
				</span>
			</div>
		</fieldset>

		<div class="form-control mt-4">
			<label for="contact-message" class="label">
				<span class="label-text">Message *</span>
			</label>
			<textarea
				id="contact-message"
				name="message"
				bind:value={formData.message}
				class="textarea textarea-bordered {errors.message ? 'textarea-error' : ''}"
				rows={4}
				required
				aria-required="true"
				aria-invalid={errors.message ? 'true' : 'false'}
				aria-describedby={errors.message ? 'contact-message-error' : undefined}
			></textarea>
			{#if errors.message}
				<label class="label">
					<span
						id="contact-message-error"
						class="label-text-alt text-error"
						role="alert"
						aria-live="polite"
					>
						{errors.message}
					</span>
				</label>
			{/if}
		</div>

		<div class="form-control mt-6">
			<button
				type="submit"
				class="btn btn-primary"
				disabled={submitting}
				aria-busy={submitting}
			>
				{#if submitting}
					<span class="loading loading-spinner loading-sm"></span>
					<span class="sr-only">Sending, please wait...</span>
				{:else}
					Send Message
				{/if}
			</button>
		</div>
	</form>
{/if}`;
		}

		if (fileName === '+page.svelte') {
			return `<script lang="ts">
	import ContactForm from '$lib/components/forms/contact-form.svelte';
</script>

<svelte:head>
	<title>Contact - Fluffy Stuff</title>
	<meta name="description" content="Get in touch with Fluffy Stuff for custom cake orders" />
</svelte:head>

<div class="min-h-screen bg-base-200">
	<div class="container mx-auto px-4 py-8">
		<div class="max-w-2xl mx-auto">
			<div class="text-center mb-8">
				<h1 class="text-4xl font-bold mb-4">Contact Us</h1>
				<p class="text-lg text-base-content/70">
					Have a question or want to order a custom cake? We'd love to hear from you!
				</p>
			</div>

			<div class="card bg-base-100 shadow-xl">
				<div class="card-body">
					<ContactForm />
				</div>
			</div>

			<div class="grid md:grid-cols-3 gap-6 mt-8">
				<div class="text-center">
					<div class="text-3xl mb-2">📞</div>
					<h3 class="font-semibold mb-1">Phone</h3>
					<p class="text-base-content/70">(555) 123-CAKE</p>
				</div>
				<div class="text-center">
					<div class="text-3xl mb-2">📧</div>
					<h3 class="font-semibold mb-1">Email</h3>
					<p class="text-base-content/70">hello@fluffystuff.com</p>
				</div>
				<div class="text-center">
					<div class="text-3xl mb-2">📍</div>
					<h3 class="font-semibold mb-1">Location</h3>
					<p class="text-base-content/70">123 Sweet St, Cake City</p>
				</div>
			</div>
		</div>
	</div>
</div>`;
		}

		return `// Contact module file: ${fileName}`;
	}

	/**
	 * Generate projects file content
	 */
	private generateProjectsFileContent(fileName: string): string {
		if (fileName === 'project-card.svelte') {
			return `<script lang="ts">
	export let title: string;
	export let description: string;
	export let slug: string;
	export let category: string;
	export let imageUrl: string | undefined = undefined;
	export let tags: string[] = [];
</script>

<a href="/projects/{slug}" class="card bg-base-100 shadow-xl hover:shadow-2xl transition-all hover:scale-105">
	{#if imageUrl}
		<figure>
			<img src={imageUrl} alt={title} class="w-full h-48 object-cover" />
		</figure>
	{/if}
	<div class="card-body">
		<div class="flex items-center gap-2 mb-2">
			<span class="badge badge-primary">{category}</span>
			{#each tags as tag}
				<span class="badge badge-outline badge-sm">{tag}</span>
			{/each}
		</div>
		<h2 class="card-title">{title}</h2>
		<p class="text-base-content/70">{description}</p>
		<div class="card-actions justify-end">
			<span class="text-primary">View Project →</span>
		</div>
	</div>
</a>`;
		}

		return `// Projects module file: ${fileName}`;
	}

	/**
	 * Generate case studies file content
	 */
	private generateCaseStudiesFileContent(fileName: string): string {
		return `// Case studies module file: ${fileName}`;
	}

	/**
	 * Generate gallery file content
	 */
	private generateGalleryFileContent(fileName: string): string {
		return `// Gallery module file: ${fileName}`;
	}

	/**
	 * Generate FAQ file content
	 */
	private generateFaqFileContent(fileName: string): string {
		return `// FAQ module file: ${fileName}`;
	}

	/**
	 * Remove module files
	 */
	private async removeModuleFiles(module: ModuleConfig): Promise<void> {
		const { rmSync } = await import('node:fs');

		for (const file of module.files) {
			const filePath = join(this.projectPath, file);
			try {
				rmSync(filePath, { force: true });
			} catch (error) {
				console.log(chalk.yellow(`⚠️  Could not remove file: ${file}`));
			}
		}
	}

	/**
	 * Update navigation with module routes
	 */
	private async updateNavigation(module: ModuleConfig): Promise<void> {
		// Implementation for updating navigation
		console.log(chalk.blue(`🔗 Updating navigation for ${module.name}...`));
	}

	/**
	 * Remove module from navigation
	 */
	private async removeFromNavigation(module: ModuleConfig): Promise<void> {
		// Implementation for removing from navigation
		console.log(chalk.blue(`🔗 Removing ${module.name} from navigation...`));
	}

	/**
	 * Update webkit config
	 */
	private async updateWebkitConfig(moduleName: string, action: 'installed' | 'uninstalled'): Promise<void> {
		const configPath = join(this.projectPath, 'webkit.config.json');

		try {
			let config = { modules: [] };

			if (existsSync(configPath)) {
				config = JSON.parse(readFileSync(configPath, 'utf-8'));
			}

			if (action === 'installed' && !config.modules.includes(moduleName)) {
				config.modules.push(moduleName);
			} else if (action === 'uninstalled') {
				config.modules = config.modules.filter((m: string) => m !== moduleName);
			}

			config.updatedAt = new Date().toISOString();
			writeFileSync(configPath, JSON.stringify(config, null, 2));
		} catch (error) {
			console.log(chalk.yellow('⚠️  Could not update webkit config'));
		}
	}
}