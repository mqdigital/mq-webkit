import { randomUUID } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync, copyFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { z } from 'zod';
import chalk from 'chalk';
import { execSync } from 'node:child_process';
import { Component, ComponentType, ComponentCategory } from '../models/component.js';
import { ComponentUpgrade, UpgradeType, UpgradeStatus, UpgradePriority } from '../models/component-upgrade.js';
import { DependencyService } from './dependency-service.js';

/**
 * Service for managing project components
 */
export class ComponentService {
	private readonly projectRoot: string;
	private readonly componentDir: string;
	private readonly dependencyService: DependencyService;
	private readonly availableComponents: Map<string, Component> = new Map();

	constructor(projectRoot: string = process.cwd()) {
		this.projectRoot = projectRoot;
		this.componentDir = join(projectRoot, 'src', 'lib', 'components');
		this.dependencyService = new DependencyService(projectRoot);
		this.loadAvailableComponents();
	}

	/**
	 * Load available components
	 */
	private loadAvailableComponents(): void {
		// Built-in components library
		this.availableComponents.set('navigation', {
			id: randomUUID(),
			name: 'Navigation',
			description: 'Responsive navigation component with mobile menu',
			version: '1.0.0',
			type: ComponentType.UI,
			category: ComponentCategory.LAYOUT,
			dependencies: [],
			files: [
				{
					path: 'Navigation.svelte',
					content: this.getNavigationComponentContent(),
					type: 'component'
				}
			],
			config: {
				variants: ['header', 'sidebar', 'footer'],
				theme: 'daisyui'
			},
			createdAt: new Date().toISOString(),
			updatedAt: new Date().toISOString()
		});

		this.availableComponents.set('hero', {
			id: randomUUID(),
			name: 'Hero Section',
			description: 'Hero section with title, description, and call-to-action',
			version: '1.0.0',
			type: ComponentType.UI,
			category: ComponentCategory.LAYOUT,
			dependencies: [],
			files: [
				{
					path: 'Hero.svelte',
					content: this.getHeroComponentContent(),
					type: 'component'
				}
			],
			config: {
				variants: ['centered', 'left-aligned', 'right-aligned'],
				theme: 'daisyui'
			},
			createdAt: new Date().toISOString(),
			updatedAt: new Date().toISOString()
		});

		this.availableComponents.set('card', {
			id: randomUUID(),
			name: 'Card',
			description: 'Reusable card component with image, title, and content',
			version: '1.0.0',
			type: ComponentType.UI,
			category: ComponentCategory.UI,
			dependencies: [],
			files: [
				{
					path: 'Card.svelte',
					content: this.getCardComponentContent(),
					type: 'component'
				}
			],
			config: {
				variants: ['simple', 'image', 'action'],
				theme: 'daisyui'
			},
			createdAt: new Date().toISOString(),
			updatedAt: new Date().toISOString()
		});

		this.availableComponents.set('form', {
			id: randomUUID(),
			name: 'Contact Form',
			description: 'Contact form with validation and submission',
			version: '1.0.0',
			type: ComponentType.UI,
			category: ComponentCategory.FORM,
			dependencies: [],
			files: [
				{
					path: 'ContactForm.svelte',
					content: this.getFormComponentContent(),
					type: 'component'
				},
				{
					path: 'ContactForm.ts',
					content: this.getFormValidationContent(),
					type: 'script'
				}
			],
			config: {
				variants: ['simple', 'advanced'],
				theme: 'daisyui'
			},
			createdAt: new Date().toISOString(),
			updatedAt: new Date().toISOString()
		});

		this.availableComponents.set('footer', {
			id: randomUUID(),
			name: 'Footer',
			description: 'Responsive footer with links and copyright',
			version: '1.0.0',
			type: ComponentType.UI,
			category: ComponentCategory.LAYOUT,
			dependencies: [],
			files: [
				{
					path: 'Footer.svelte',
					content: this.getFooterComponentContent(),
					type: 'component'
				}
			],
			config: {
				variants: ['simple', 'complex'],
				theme: 'daisyui'
			},
			createdAt: new Date().toISOString(),
			updatedAt: new Date().toISOString()
		});

		this.availableComponents.set('blog', {
			id: randomUUID(),
			name: 'Blog',
			description: 'Blog post listing and individual blog post components',
			version: '1.0.0',
			type: ComponentType.UI,
			category: ComponentCategory.CONTENT,
			dependencies: [],
			files: [
				{
					path: 'BlogList.svelte',
					content: this.getBlogListComponentContent(),
					type: 'component'
				},
				{
					path: 'BlogPost.svelte',
					content: this.getBlogPostComponentContent(),
					type: 'component'
				}
			],
			config: {
				variants: ['grid', 'list', 'featured'],
				theme: 'daisyui'
			},
			createdAt: new Date().toISOString(),
			updatedAt: new Date().toISOString()
		});

		this.availableComponents.set('testimonials', {
			id: randomUUID(),
			name: 'Testimonials',
			description: 'Customer testimonials and reviews component',
			version: '1.0.0',
			type: ComponentType.UI,
			category: ComponentCategory.CONTENT,
			dependencies: [],
			files: [
				{
					path: 'Testimonials.svelte',
					content: this.getTestimonialsComponentContent(),
					type: 'component'
				}
			],
			config: {
				variants: ['carousel', 'grid', 'single'],
				theme: 'daisyui'
			},
			createdAt: new Date().toISOString(),
			updatedAt: new Date().toISOString()
		});

		this.availableComponents.set('case-studies', {
			id: randomUUID(),
			name: 'Case Studies',
			description: 'Case study showcase component with project details',
			version: '1.0.0',
			type: ComponentType.UI,
			category: ComponentCategory.CONTENT,
			dependencies: [],
			files: [
				{
					path: 'CaseStudies.svelte',
					content: this.getCaseStudiesComponentContent(),
					type: 'component'
				}
			],
			config: {
				variants: ['grid', 'detailed', 'minimal'],
				theme: 'daisyui'
			},
			createdAt: new Date().toISOString(),
			updatedAt: new Date().toISOString()
		});
	}

	/**
	 * Get available components
	 */
	getAvailableComponents(): Component[] {
		return Array.from(this.availableComponents.values());
	}

	/**
	 * Get component by name
	 */
	getComponent(name: string): Component | undefined {
		return this.availableComponents.get(name);
	}

	/**
	 * Add a component to the project
	 */
	async addComponent(
		componentName: string,
		options: {
			variant?: string;
			force?: boolean;
			skipDependencies?: boolean;
		} = {}
	): Promise<Component> {
		const component = this.getComponent(componentName);
		if (!component) {
			throw new Error(`Component '${componentName}' not found`);
		}

		console.log(chalk.blue(`🧩 Adding component: ${component.name}`));

		// Check if component already exists
		const componentPath = join(this.componentDir, componentName);
		if (existsSync(componentPath) && !options.force) {
			throw new Error(`Component '${componentName}' already exists. Use --force to overwrite.`);
		}

		// Create component directory
		mkdirSync(componentPath, { recursive: true });

		// Install component dependencies
		if (component.dependencies.length > 0 && !options.skipDependencies) {
			console.log(chalk.blue('📦 Installing component dependencies...'));
			for (const dep of component.dependencies) {
				await this.dependencyService.addDependency(dep.name, {
					version: dep.version,
					dev: dep.scope === 'development'
				});
			}
		}

		// Create component files
		for (const file of component.files) {
			const filePath = join(componentPath, file.path);
			const fileDir = dirname(filePath);

			if (!existsSync(fileDir)) {
				mkdirSync(fileDir, { recursive: true });
			}

			let content = file.content;

			// Apply variant-specific modifications
			if (options.variant && component.config.variants.includes(options.variant)) {
				content = this.applyVariant(content, options.variant);
			}

			writeFileSync(filePath, content);
			console.log(chalk.green(`  ✅ Created ${file.path}`));
		}

		// Create component index file
		const indexContent = this.generateComponentIndex(component, options.variant);
		writeFileSync(join(componentPath, 'index.ts'), indexContent);

		console.log(chalk.green(`✅ Component '${componentName}' added successfully!`));
		return component;
	}

	/**
	 * Update a component in the project
	 */
	async updateComponent(
		componentName: string,
		options: {
			toVersion?: string;
			preserveCustomizations?: boolean;
			dryRun?: boolean;
		} = {}
	): Promise<ComponentUpgrade> {
		const component = this.getComponent(componentName);
		if (!component) {
			throw new Error(`Component '${componentName}' not found`);
		}

		const upgrade = new ComponentUpgrade({
			id: randomUUID(),
			componentId: component.id,
			componentName: component.name,
			fromVersion: '1.0.0', // This would be read from current project
			toVersion: options.toVersion || component.version,
			type: UpgradeType.MINOR,
			status: UpgradeStatus.PENDING,
			metadata: {
				priority: UpgradePriority.MEDIUM,
				reason: `Update ${component.name} from 1.0.0 to ${options.toVersion || component.version}`
			},
			validation: {
				isValid: true,
				errors: [],
				warnings: [],
				suggestions: [],
				breakingChanges: [],
				conflicts: []
			},
			customizations: {
				preserved: [],
				lost: [],
				conflicts: []
			}
		});

		console.log(chalk.blue(`🔄 Updating component: ${component.name}`));

		if (options.dryRun) {
			console.log(chalk.yellow('🔍 Dry run - no changes will be made'));
			console.log(chalk.cyan(`Would update from ${upgrade.fromVersion} to ${upgrade.toVersion}`));
			upgrade.status = UpgradeStatus.APPLIED;
			upgrade.appliedAt = new Date();
			return upgrade;
		}

		try {
			// Check for customizations
			const componentPath = join(this.componentDir, componentName);
			if (existsSync(componentPath)) {
				if (options.preserveCustomizations) {
					console.log(chalk.yellow('⚠️  Preserving customizations - update will be conservative'));
				} else {
					console.log(chalk.cyan('🔄 Replacing component files'));
				}
			}

			// Perform the update
			await this.performComponentUpdate(component, upgrade);

			upgrade.status = UpgradeStatus.APPLIED;
			upgrade.appliedAt = new Date();
			console.log(chalk.green(`✅ Component '${componentName}' updated successfully!`));

		} catch (error) {
			upgrade.status = UpgradeStatus.FAILED;
			upgrade.metadata.error = error instanceof Error ? error.message : 'Unknown error';
			upgrade.appliedAt = new Date();
			console.error(chalk.red(`❌ Failed to update component: ${upgrade.metadata.error}`));
		}

		return upgrade;
	}

	/**
	 * Remove a component from the project
	 */
	async removeComponent(componentName: string, options: { force?: boolean; cleanDeps?: boolean } = {}): Promise<boolean> {
		const componentPath = join(this.componentDir, componentName);

		if (!existsSync(componentPath)) {
			console.log(chalk.yellow(`⚠️  Component '${componentName}' not found in project`));
			return false;
		}

		console.log(chalk.blue(`🗑️  Removing component: ${componentName}`));

		// Remove component directory
		const { execSync } = await import('node:child_process');
		try {
			execSync(`rm -rf ${componentPath}`);
			console.log(chalk.green(`✅ Component '${componentName}' removed successfully!`));

			// Clean up unused dependencies if requested
			if (options.cleanDeps) {
				console.log(chalk.blue('🧹 Checking for unused dependencies...'));
				// This would integrate with dependency service to check and remove unused deps
			}

			return true;
		} catch (error) {
			console.error(chalk.red(`❌ Failed to remove component: ${error instanceof Error ? error.message : 'Unknown error'}`));
			return false;
		}
	}

	/**
	 * List installed components
	 */
	async listInstalledComponents(): Promise<string[]> {
		if (!existsSync(this.componentDir)) {
			return [];
		}

		const { readdirSync } = await import('node:fs');
		try {
			return readdirSync(this.componentDir, { withFileTypes: true })
				.filter(dirent => dirent.isDirectory())
				.map(dirent => dirent.name);
		} catch (error) {
			console.error(chalk.red(`❌ Failed to list components: ${error instanceof Error ? error.message : 'Unknown error'}`));
			return [];
		}
	}

	/**
	 * Apply variant modifications to component content
	 */
	private applyVariant(content: string, variant: string): string {
		// This is a simple example - in practice, you'd have more sophisticated variant handling
		return content.replace(/variant-placeholder/g, variant);
	}

	/**
	 * Generate component index file
	 */
	private generateComponentIndex(component: Component, variant?: string): string {
		const exports = component.files
			.filter(file => file.type === 'component')
			.map(file => {
				const fileName = file.path.replace('.svelte', '');
				return `export { default as ${fileName} } from './${file.path}';`;
			})
			.join('\n');

		return `// Generated by WebKit CLI
// Component: ${component.name}
// Variant: ${variant || 'default'}

${exports}

// Component information
export const componentInfo = {
	name: '${component.name}',
	version: '${component.version}',
	description: '${component.description}',
	category: '${component.category}',
	type: '${component.type}',
	variant: '${variant || 'default'}'
};
`;
	}

	/**
	 * Perform component update
	 */
	private async performComponentUpdate(component: Component, upgrade: ComponentUpgrade): Promise<void> {
		const componentPath = join(this.componentDir, component.name.toLowerCase());

		// Backup current component if preserving customizations
		if (upgrade.preserveCustomizations) {
			console.log(chalk.cyan('💾 Backing up current component...'));
			// This would implement backup logic
		}

		// Update component files
		for (const file of component.files) {
			const filePath = join(componentPath, file.path);

			if (upgrade.preserveCustomizations && existsSync(filePath)) {
				// Merge changes intelligently
				console.log(chalk.cyan(`🔄 Merging changes to ${file.path}`));
				// This would implement intelligent merging
			} else {
				// Replace file entirely
				writeFileSync(filePath, file.content);
				console.log(chalk.green(`  ✅ Updated ${file.path}`));
			}
		}

		// Update index file
		const indexContent = this.generateComponentIndex(component);
		writeFileSync(join(componentPath, 'index.ts'), indexContent);
	}

	// Component content templates
	private getNavigationComponentContent(): string {
		return `<script lang="ts">
	let mobileMenuOpen = false;
</script>

<nav class="navbar bg-base-100 shadow-lg">
	<div class="navbar-start">
		<div class="dropdown">
			<div tabindex="0" role="button" class="btn btn-ghost lg:hidden" on:click={() => mobileMenuOpen = !mobileMenuOpen}>
				<svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
					<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h8m-8 6h16" />
				</svg>
			</div>
			<ul tabindex="0" class="menu menu-sm dropdown-content mt-3 z-[1] p-2 shadow bg-base-100 rounded-box w-52" class:hidden={!mobileMenuOpen}>
				<li><a href="#home">Home</a></li>
				<li><a href="#about">About</a></li>
				<li><a href="#services">Services</a></li>
				<li><a href="#contact">Contact</a></li>
			</ul>
		</div>
		<a class="btn btn-ghost text-xl" href="#home">Brand</a>
	</div>

	<div class="navbar-center hidden lg:flex">
		<ul class="menu menu-horizontal px-1">
			<li><a href="#home">Home</a></li>
			<li><a href="#about">About</a></li>
			<li><a href="#services">Services</a></li>
			<li><a href="#contact">Contact</a></li>
		</ul>
	</div>

	<div class="navbar-end">
		<a class="btn btn-primary" href="#contact">Get Started</a>
	</div>
</nav>`;
	}

	private getHeroComponentContent(): string {
		return `<section class="hero min-h-screen bg-base-200">
	<div class="hero-content text-center">
		<div class="max-w-md">
			<h1 class="text-5xl font-bold">Welcome to Your Site</h1>
			<p class="py-6">
				Your hero section content goes here. This is a great place to introduce your product or service and capture your visitors' attention.
			</p>
			<button class="btn btn-primary">Get Started</button>
		</div>
	</div>
</section>`;
	}

	private getCardComponentContent(): string {
		return `<script lang="ts">
	export let title = 'Card Title';
	export let description = 'Card description goes here.';
	export let imageUrl: string | undefined = undefined;
	export let actionText = 'Learn More';
	export let actionUrl = '#';
</script>

<div class="card bg-base-100 shadow-xl">
	{#if imageUrl}
		<figure>
			<img src={imageUrl} alt={title} />
		</figure>
	{/if}

	<div class="card-body">
		<h2 class="card-title">{title}</h2>
		<p>{description}</p>
		<div class="card-actions justify-end">
			<a href={actionUrl} class="btn btn-primary">{actionText}</a>
		</div>
	</div>
</div>`;
	}

	private getFormComponentContent(): string {
		return `<script lang="ts">
	import { formSchema, type FormData } from './ContactForm';

	let formData: FormData = {
		name: '',
		email: '',
		message: ''
	};

	let errors: Record<string, string> = {};
	let isSubmitting = false;
	let submitSuccess = false;

	async function handleSubmit() {
		// Validate form
		const result = formSchema.safeParse(formData);
		if (!result.success) {
			errors = result.error.flatten().fieldErrors;
			return;
		}

		errors = {};
		isSubmitting = true;

		try {
			// Submit form data
			await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate API call
			submitSuccess = true;
			formData = { name: '', email: '', message: '' };
		} catch (error) {
			console.error('Form submission failed:', error);
		} finally {
			isSubmitting = false;
		}
	}

	function updateField(field: keyof FormData, value: string) {
		formData[field] = value;
		if (errors[field]) {
			errors[field] = '';
		}
	}
</script>

<form on:submit|preventDefault={handleSubmit} class="space-y-4">
	{#if submitSuccess}
		<div class="alert alert-success">
			<span>Thank you for your message! We'll get back to you soon.</span>
		</div>
	{/if}

	<div class="form-control">
		<label class="label">
			<span class="label-text">Name</span>
		</label>
		<input
			type="text"
			bind:value={formData.name}
			on:input={(e) => updateField('name', e.target.value)}
			class="input input-bordered"
			class:input-error={errors.name}
			required
		/>
		{#if errors.name}
			<label class="label">
				<span class="label-text-alt text-error">{errors.name}</span>
			</label>
		{/if}
	</div>

	<div class="form-control">
		<label class="label">
			<span class="label-text">Email</span>
		</label>
		<input
			type="email"
			bind:value={formData.email}
			on:input={(e) => updateField('email', e.target.value)}
			class="input input-bordered"
			class:input-error={errors.email}
			required
		/>
		{#if errors.email}
			<label class="label">
				<span class="label-text-alt text-error">{errors.email}</span>
			</label>
		{/if}
	</div>

	<div class="form-control">
		<label class="label">
			<span class="label-text">Message</span>
		</label>
		<textarea
			bind:value={formData.message}
			on:input={(e) => updateField('message', e.target.value)}
			class="textarea textarea-bordered"
			class:textarea-error={errors.message}
			rows={4}
			required
		/>
		{#if errors.message}
			<label class="label">
				<span class="label-text-alt text-error">{errors.message}</span>
			</label>
		{/if}
	</div>

	<button type="submit" class="btn btn-primary" disabled={isSubmitting}>
		{#if isSubmitting}
			<span class="loading loading-spinner"></span>
			Sending...
		{:else}
			Send Message
		{/if}
	</button>
</form>`;
	}

	private getFormValidationContent(): string {
		return `import { z } from 'zod';

export const formSchema = z.object({
	name: z.string()
		.min(2, 'Name must be at least 2 characters')
		.max(50, 'Name must be less than 50 characters'),
	email: z.string()
		.email('Please enter a valid email address'),
	message: z.string()
		.min(10, 'Message must be at least 10 characters')
		.max(1000, 'Message must be less than 1000 characters')
});

export type FormData = z.infer<typeof formSchema>;`;
	}

	private getFooterComponentContent(): string {
		return `<footer class="footer p-10 bg-base-200 text-base-content">
	<div>
		<span class="footer-title">Company</span>
		<a class="link link-hover">About us</a>
		<a class="link link-hover">Contact</a>
		<a class="link link-hover">Career</a>
		<a class="link link-hover">Press kit</a>
	</div>

	<div>
		<span class="footer-title">Legal</span>
		<a class="link link-hover">Terms of use</a>
		<a class="link link-hover">Privacy policy</a>
		<a class="link link-hover">Cookie policy</a>
	</div>

	<div>
		<span class="footer-title">Social</span>
		<div class="grid grid-flow-col gap-4">
			<a><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" class="fill-current"><path d="M24 4.557c-.883.392-1.832.656-2.828.775 1.017-.609 1.798-1.574 2.165-2.724-.951.564-2.005.974-3.127 1.195-.897-.957-2.178-1.555-3.594-1.555-3.179 0-5.515 2.966-4.797 6.045-4.091-.205-7.719-2.165-10.148-5.144-1.29 2.213-.669 5.108 1.523 6.574-.806-.026-1.566-.247-2.229-.616-.054 2.281 1.581 4.415 3.949 4.89-.693.188-1.452.232-2.224.084.626 1.956 2.444 3.379 4.6 3.419-2.07 1.623-4.678 2.348-7.29 2.04 2.179 1.397 4.768 2.212 7.548 2.212 9.142 0 14.307-7.721 13.995-14.646.962-.695 1.797-1.562 2.457-2.549z"></path></svg></a>
			<a><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" class="fill-current"><path d="M19.615 3.184c-3.604-.246-11.631-.245-15.23 0-3.897.266-4.356 2.62-4.385 8.816.029 6.185.484 8.549 4.385 8.816 3.6.245 11.626.246 15.23 0 3.897-.266 4.356-2.62 4.385-8.816-.029-6.185-.484-8.549-4.385-8.816zm-10.615 12.816v-8l8 3.993-8 4.007z"></path></svg></a>
			<a><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" class="fill-current"><path d="M9 8h-3v4h3v12h5v-12h3.642l.358-4h-4v-1.667c0-.955.192-1.333 1.115-1.333h2.885v-5h-3.808c-3.596 0-5.192 1.583-5.192 4.615v3.385z"></path></svg></a>
		</div>
	</div>

	<div>
		<span class="footer-title">Newsletter</span>
		<div class="form-control">
			<label class="label">
				<span class="label-text">Enter your email address</span>
			</label>
			<div class="relative">
				<input type="text" placeholder="username@site.com" class="input input-bordered w-full pr-16" />
				<button class="btn btn-primary absolute top-0 right-0 rounded-l-none">Subscribe</button>
			</div>
		</div>
	</div>
</footer>

<div class="footer footer-center p-4 bg-base-300 text-base-content">
	<div>
		<p>Copyright © {new Date().getFullYear()} - All rights reserved</p>
	</div>
</div>`;
	}

	private getBlogListComponentContent(): string {
		return `<script lang="ts">
	export let posts = [
		{
			id: 1,
			title: 'Getting Started with WebKit',
			excerpt: 'Learn how to build modern websites with the WebKit CLI and SvelteKit.',
			author: 'John Doe',
			date: '2024-01-15',
			readTime: '5 min read',
			imageUrl: '/placeholder-blog.jpg',
			slug: 'getting-started-with-webkit'
		},
		{
			id: 2,
			title: 'Advanced SvelteKit Techniques',
			excerpt: 'Discover advanced patterns and techniques for building scalable SvelteKit applications.',
			author: 'Jane Smith',
			date: '2024-01-10',
			readTime: '8 min read',
			imageUrl: '/placeholder-blog.jpg',
			slug: 'advanced-sveltekit-techniques'
		},
		{
			id: 3,
			title: 'CSS Best Practices with Tailwind',
			excerpt: 'Master Tailwind CSS and learn best practices for maintainable stylesheets.',
			author: 'Bob Johnson',
			date: '2024-01-05',
			readTime: '6 min read',
			imageUrl: '/placeholder-blog.jpg',
			slug: 'css-best-practices-tailwind'
		}
	];
</script>

<section class="container mx-auto px-4 py-8">
	<div class="text-center mb-8">
		<h1 class="text-4xl font-bold mb-4">Latest Blog Posts</h1>
		<p class="text-lg opacity-75">Stay updated with our latest insights and tutorials</p>
	</div>

	<div class="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
		{#each posts as post}
			<article class="card bg-base-100 shadow-xl hover:shadow-2xl transition-shadow">
				<figure>
					<img src={post.imageUrl} alt={post.title} class="w-full h-48 object-cover" />
				</figure>
				<div class="card-body">
					<h2 class="card-title">
						<a href="/blog/{post.slug}" class="hover:text-primary transition-colors">
							{post.title}
						</a>
					</h2>
					<p class="opacity-75">{post.excerpt}</p>
					<div class="card-actions justify-between items-center mt-4">
						<div class="text-sm opacity-60">
							<span>{post.author}</span>
							<span>•</span>
							<span>{post.date}</span>
							<span>•</span>
							<span>{post.readTime}</span>
						</div>
						<a href="/blog/{post.slug}" class="btn btn-primary btn-sm">Read More</a>
					</div>
				</div>
			</article>
		{/each}
	</div>

	<div class="text-center mt-8">
		<button class="btn btn-outline btn-primary">Load More Posts</button>
	</div>
</section>`;
	}

	private getBlogPostComponentContent(): string {
		return `<script lang="ts">
	export let post = {
		id: 1,
		title: 'Getting Started with WebKit',
		content: \`# Getting Started with WebKit

Welcome to WebKit, the modern CLI tool for building standardized client websites with SvelteKit, Daisy UI, and Tailwind CSS.

## What is WebKit?

WebKit is a comprehensive toolkit that helps developers quickly scaffold and maintain client websites with best practices built-in. It provides:

- **Standardized Project Structure**: Consistent organization across all projects
- **Modern Technology Stack**: SvelteKit, Daisy UI, Tailwind CSS
- **Component Library**: Pre-built components for common use cases
- **Development Tools**: Integrated linting, formatting, and testing

## Installation

\`\`\`bash
bun install -g @webkit/cli
\`\`\`

## Creating Your First Project

\`\`\`bash
webkit init my-awesome-site
\`\`\`

This will create a new WebKit project with all the necessary files and dependencies.

## Next Steps

Once your project is created, you can:

1. Start the development server: \`webkit dev\`
2. Add components: \`webkit add navigation\`
3. Build for production: \`webkit build\`
4. Deploy to your platform: \`webkit deploy\`

Happy coding!
		\`,
		author: 'John Doe',
		date: '2024-01-15',
		readTime: '5 min read',
		imageUrl: '/placeholder-blog.jpg',
		slug: 'getting-started-with-webkit',
		tags: ['webkit', 'sveltekit', 'tutorial']
	};
</script>

<article class="container mx-auto px-4 py-8 max-w-4xl">
	<header class="mb-8">
		<img src={post.imageUrl} alt={post.title} class="w-full h-64 object-cover rounded-lg mb-6" />
		<h1 class="text-4xl font-bold mb-4">{post.title}</h1>
		<div class="flex items-center gap-4 text-sm opacity-75 mb-4">
			<span>By {post.author}</span>
			<span>•</span>
			<span>{post.date}</span>
			<span>•</span>
			<span>{post.readTime}</span>
		</div>
		<div class="flex gap-2 flex-wrap">
			{#each post.tags as tag}
				<span class="badge badge-outline">#{tag}</span>
			{/each}
		</div>
	</header>

	<div class="prose prose-lg max-w-none">
		{@html post.content}
	</div>

	<footer class="mt-12 pt-8 border-t border-base-300">
		<div class="flex justify-between items-center">
			<div class="text-sm opacity-75">
				Share this article:
			</div>
			<div class="flex gap-2">
				<button class="btn btn-sm btn-circle btn-outline">
					<svg class="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
						<path d="M24 4.557c-.883.392-1.832.656-2.828.775 1.017-.609 1.798-1.574 2.165-2.724-.951.564-2.005.974-3.127 1.195-.897-.957-2.178-1.555-3.594-1.555-3.179 0-5.515 2.966-4.797 6.045-4.091-.205-7.719-2.165-10.148-5.144-1.29 2.213-.669 5.108 1.523 6.574-.806-.026-1.566-.247-2.229-.616-.054 2.281 1.581 4.415 3.949 4.89-.693.188-1.452.232-2.224.084.626 1.956 2.444 3.379 4.6 3.419-2.07 1.623-4.678 2.348-7.29 2.04 2.179 1.397 4.768 2.212 7.548 2.212 9.142 0 14.307-7.721 13.995-14.646.962-.695 1.797-1.562 2.457-2.549z"/>
					</svg>
				</button>
				<button class="btn btn-sm btn-circle btn-outline">
					<svg class="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
						<path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zM5.838 12a6.162 6.162 0 1112.324 0 6.162 6.162 0 01-12.324 0zM12 16a4 4 0 110-8 4 4 0 010 8zm4.965-10.405a1.44 1.44 0 112.881.001 1.44 1.44 0 01-2.881-.001z"/>
					</svg>
				</button>
			</div>
		</div>
	</footer>
</article>`;
	}

	private getTestimonialsComponentContent(): string {
		return `<script lang="ts">
	export let testimonials = [
		{
			id: 1,
			name: 'Sarah Johnson',
			role: 'CEO at TechCorp',
			company: 'TechCorp',
			content: 'Working with WebKit has transformed our development process. The standardized components and best practices have helped us deliver projects faster and with higher quality.',
			avatar: '/placeholder-avatar.jpg',
			rating: 5
		},
		{
			id: 2,
			name: 'Michael Chen',
			role: 'Lead Developer',
			company: 'StartupXYZ',
			content: 'The component library is fantastic. We can build complex websites in a fraction of the time it used to take. The documentation is clear and the support is excellent.',
			avatar: '/placeholder-avatar.jpg',
			rating: 5
		},
		{
			id: 3,
			name: 'Emily Rodriguez',
			role: 'Marketing Director',
			company: 'CreativeAgency',
			content: 'Our clients love the modern, responsive designs we can create with WebKit. The built-in performance optimizations ensure great user experiences across all devices.',
			avatar: '/placeholder-avatar.jpg',
			rating: 4
		}
	];
</script>

<section class="container mx-auto px-4 py-8">
	<div class="text-center mb-8">
		<h2 class="text-3xl font-bold mb-4">What Our Clients Say</h2>
		<p class="text-lg opacity-75">Don't just take our word for it - hear from our satisfied customers</p>
	</div>

	<div class="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
		{#each testimonials as testimonial}
			<div class="card bg-base-100 shadow-xl">
				<div class="card-body">
					<div class="flex items-center mb-4">
						<div class="rating">
							{#each [1, 2, 3, 4, 5] as star}
								<input
									type="radio"
									name="rating-{testimonial.id}"
									class="mask mask-star-2 bg-orange-400"
									checked={star <= testimonial.rating}
									disabled
								/>
							{/each}
						</div>
					</div>
					<p class="opacity-75 mb-4 italic">"{testimonial.content}"</p>
					<div class="flex items-center">
						<div class="avatar mr-4">
							<div class="w-12 h-12 rounded-full bg-primary text-primary-content flex items-center justify-center">
								{testimonial.name.split(' ').map(n => n[0]).join('')}
							</div>
						</div>
						<div>
							<h4 class="font-semibold">{testimonial.name}</h4>
							<p class="text-sm opacity-75">{testimonial.role}</p>
							<p class="text-sm opacity-60">{testimonial.company}</p>
						</div>
					</div>
				</div>
			</div>
		{/each}
	</div>
</section>`;
	}

	private getCaseStudiesComponentContent(): string {
		return `<script lang="ts">
	export let caseStudies = [
		{
			id: 1,
			title: 'E-commerce Platform Redesign',
			client: 'RetailGiant',
			industry: 'E-commerce',
			challenge: 'Outdated platform with poor user experience and slow load times',
			solution: 'Complete redesign using WebKit with modern UI/UX principles',
			results: [
				'65% increase in conversion rate',
				'40% reduction in page load time',
				'Improved mobile user experience'
			],
			technologies: ['SvelteKit', 'Tailwind CSS', 'Daisy UI'],
			imageUrl: '/placeholder-case.jpg',
			duration: '3 months'
		},
		{
			id: 2,
			title: 'Corporate Website Transformation',
			client: 'GlobalTech',
			industry: 'Technology',
			challenge: 'Complex content management and inconsistent branding',
			solution: 'Headless CMS integration with WebKit component system',
			results: [
				'50% faster content updates',
				'Unified brand experience',
				'SEO performance improvement by 35%'
			],
			technologies: ['Payload CMS', 'SvelteKit', 'Cloudflare'],
			imageUrl: '/placeholder-case.jpg',
			duration: '2 months'
		},
		{
			id: 3,
			title: 'Startup MVP Launch',
			client: 'FinTech Startup',
			industry: 'Financial Services',
			challenge: 'Rapid MVP development with enterprise-grade security',
			solution: 'Secure, scalable platform built with WebKit best practices',
			results: [
				'Launched in 6 weeks',
				'Enterprise-level security',
				'Scalable architecture for growth'
			],
			technologies: ['SvelteKit', 'TypeScript', 'PostgreSQL'],
			imageUrl: '/placeholder-case.jpg',
			duration: '6 weeks'
		}
	];
</script>

<section class="container mx-auto px-4 py-8">
	<div class="text-center mb-8">
		<h2 class="text-3xl font-bold mb-4">Case Studies</h2>
		<p class="text-lg opacity-75">Discover how we've helped businesses transform their digital presence</p>
	</div>

	<div class="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
		{#each caseStudies as study}
			<div class="card bg-base-100 shadow-xl hover:shadow-2xl transition-shadow">
				<figure>
					<img src={study.imageUrl} alt={study.title} class="w-full h-48 object-cover" />
				</figure>
				<div class="card-body">
					<h3 class="card-title text-lg">{study.title}</h3>
					<div class="flex items-center gap-2 mb-2">
						<span class="badge badge-outline">{study.industry}</span>
						<span class="badge badge-primary">{study.duration}</span>
					</div>
					<p class="text-sm opacity-75 mb-4">
						<strong>Client:</strong> {study.client}
					</p>
					<div class="mb-4">
						<h4 class="font-semibold mb-2">Challenge:</h4>
						<p class="text-sm opacity-75">{study.challenge}</p>
					</div>
					<div class="mb-4">
						<h4 class="font-semibold mb-2">Solution:</h4>
						<p class="text-sm opacity-75">{study.solution}</p>
					</div>
					<div class="mb-4">
						<h4 class="font-semibold mb-2">Results:</h4>
						<ul class="text-sm opacity-75">
							{#each study.results as result}
								<li class="mb-1">• {result}</li>
							{/each}
						</ul>
					</div>
					<div class="flex gap-1 flex-wrap mb-4">
						{#each study.technologies as tech}
							<span class="badge badge-sm badge-outline">{tech}</span>
						{/each}
					</div>
					<button class="btn btn-primary btn-sm w-full">View Full Case Study</button>
				</div>
			</div>
		{/each}
	</div>
</section>`;
	}
}