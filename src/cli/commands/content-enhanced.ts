import inquirer from 'inquirer';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { BaseCommand, CommandOptions } from '../base-command.js';
import { IntegrationService } from '../../services/integration.service.js';
import { PageBuilderService } from '../../services/page-builder.service.js';

export interface ContentOptions extends CommandOptions {
	title?: string;
	description?: string;
	template?: string;
	force?: boolean;
	components?: string;
	type?: 'page' | 'post' | 'case-study' | 'project';
	category?: string;
	tags?: string;
	slug?: string;
	published?: boolean;
	featured?: boolean;
}

export class ContentCommand extends BaseCommand {
	private integrationService: IntegrationService;
	private pageBuilderService: PageBuilderService;

	constructor() {
		super();
		this.integrationService = new IntegrationService();
		this.pageBuilderService = new PageBuilderService();
	}

	async execute(options: ContentOptions, action?: string, contentName?: string): Promise<void> {
		if (!action) {
			this.error('Content action is required');
			this.info('Available actions: create, list, info, update, delete');
			process.exit(1);
		}

		const normalizedAction = action.toLowerCase();

		switch (normalizedAction) {
			case 'create':
				await this.createContent(contentName, options);
				break;

			case 'list':
				await this.listContent(options);
				break;

			case 'info':
				await this.showContentInfo(contentName, options);
				break;

			case 'update':
				await this.updateContent(contentName, options);
				break;

			case 'delete':
				await this.deleteContent(contentName, options);
				break;

			default:
				this.error(`Unknown content action: ${action}`);
				this.info('Available actions: create, list, info, update, delete');
				process.exit(1);
		}
	}

	private async createContent(contentName?: string, options?: ContentOptions): Promise<void> {
		this.validateProject();

		// Get content name and type
		const { name, type } = await this.getContentDetails(contentName, options);
		if (!name) {
			return;
		}

		this.info(`📝 Creating ${type}: ${name}`);

		// Get content details
		const contentDetails = await this.gatherContentDetails(type, name, options);

		// Check if content already exists
		const contentPath = this.getContentPath(type, name, contentDetails);
		if (existsSync(contentPath) && !options?.force) {
			this.warn(`Content already exists: ${contentPath}`);
			const { overwrite } = await inquirer.prompt([
				{
					type: 'confirm',
					name: 'overwrite',
					message: `Content already exists. Overwrite?`,
					default: false
				}
			]);

			if (!overwrite) {
				this.info('Content creation cancelled.');
				return;
			}
		}

		// Create the content
		this.step(1, 3, 'Creating content structure...');
		await this.createContentStructure(type, name, contentDetails, contentPath);

		this.step(2, 3, 'Generating content files...');
		await this.generateContentFiles(type, name, contentDetails, contentPath);

		this.step(3, 3, 'Updating project configuration...');
		await this.updateProjectConfiguration(type, name, contentDetails);

		this.success(`✅ ${type.charAt(0).toUpperCase() + type.slice(1)} '${name}' created successfully!`);
		this.info(`📍 Location: ${contentPath}`);

		// Show next steps
		this.showContentNextSteps(type, name, contentPath);
	}

	private async listContent(options?: ContentOptions): Promise<void> {
		this.validateProject();

		const type = options?.type || 'page';
		const contentList = await this.getContentList(type);

		if (contentList.length === 0) {
			this.info(`No ${type}s found in this project`);
			return;
		}

		this.info(`📋 ${type.charAt(0).toUpperCase() + type.slice(1)}s:`);

		contentList.forEach(item => {
			this.info(`${chalk.green(item.name)}`);
			this.info(`  Title: ${item.title}`);
			if (item.description) {
				this.info(`  Description: ${item.description}`);
			}
			if (item.category) {
				this.info(`  Category: ${item.category}`);
			}
			if (item.tags && item.tags.length > 0) {
				this.info(`  Tags: ${item.tags.join(', ')}`);
			}
			this.info(`  Created: ${new Date(item.createdAt).toLocaleDateString()}`);
			this.info(`  Status: ${item.published ? 'Published' : 'Draft'}`);
			this.info('');
		});
	}

	private async showContentInfo(contentName?: string, options?: ContentOptions): Promise<void> {
		if (!contentName) {
			this.error('Content name is required');
			return;
		}

		this.validateProject();

		const type = options?.type || 'page';
		const contentInfo = await this.getContentInfo(contentName, type);

		if (!contentInfo) {
			this.error(`${type.charAt(0).toUpperCase() + type.slice(1)} not found: ${contentName}`);
			return;
		}

		this.info(`📋 ${type.charAt(0).toUpperCase() + type.slice(1)} Information:`);
		this.info(`Name: ${chalk.green(contentInfo.name)}`);
		this.info(`Title: ${contentInfo.title}`);
		this.info(`Description: ${contentInfo.description || 'No description'}`);
		this.info(`Type: ${contentInfo.type}`);
		this.info(`Status: ${contentInfo.published ? 'Published' : 'Draft'}`);
		this.info(`Created: ${new Date(contentInfo.createdAt).toLocaleDateString()}`);
		this.info(`Updated: ${new Date(contentInfo.updatedAt).toLocaleDateString()}`);

		if (contentInfo.category) {
			this.info(`Category: ${contentInfo.category}`);
		}

		if (contentInfo.tags && contentInfo.tags.length > 0) {
			this.info(`Tags: ${contentInfo.tags.join(', ')}`);
		}

		if (contentInfo.components && contentInfo.components.length > 0) {
			this.info(`Components: ${contentInfo.components.join(', ')}`);
		}

		this.info(`Location: ${contentInfo.filePath}`);
	}

	private async updateContent(contentName?: string, options?: ContentOptions): Promise<void> {
		if (!contentName) {
			this.error('Content name is required');
			return;
		}

		this.validateProject();

		const type = options?.type || 'page';
		const contentInfo = await this.getContentInfo(contentName, type);

		if (!contentInfo) {
			this.error(`${type.charAt(0).toUpperCase() + type.slice(1)} not found: ${contentName}`);
			return;
		}

		this.info(`🔄 Updating ${type}: ${contentName}`);

		// Gather updated content details
		const updatedDetails = await this.gatherContentDetails(type, contentName, options, contentInfo);

		// Update the content
		this.step(1, 2, 'Updating content files...');
		await this.updateContentFiles(type, contentName, updatedDetails, contentInfo.filePath);

		this.step(2, 2, 'Updating project configuration...');
		await this.updateProjectConfiguration(type, contentName, updatedDetails);

		this.success(`✅ ${type.charAt(0).toUpperCase() + type.slice(1)} '${contentName}' updated successfully!`);
	}

	private async deleteContent(contentName?: string, options?: ContentOptions): Promise<void> {
		if (!contentName) {
			this.error('Content name is required');
			return;
		}

		this.validateProject();

		const type = options?.type || 'page';
		const contentInfo = await this.getContentInfo(contentName, type);

		if (!contentInfo) {
			this.error(`${type.charAt(0).toUpperCase() + type.slice(1)} not found: ${contentName}`);
			return;
		}

		this.info(`🗑️ Deleting ${type}: ${contentName}`);

		// Confirm deletion
		if (!options?.force) {
			const { confirm } = await inquirer.prompt([
				{
					type: 'confirm',
					name: 'confirm',
					message: `Are you sure you want to delete the ${type} '${contentName}'? This action cannot be undone.`,
					default: false
				}
			]);

			if (!confirm) {
				this.info('Content deletion cancelled.');
				return;
			}
		}

		// Delete the content
		this.step(1, 2, 'Removing content files...');
		await this.deleteContentFiles(type, contentName, contentInfo.filePath);

		this.step(2, 2, 'Updating project configuration...');
		await this.removeFromProjectConfiguration(type, contentName);

		this.success(`✅ ${type.charAt(0).toUpperCase() + type.slice(1)} '${contentName}' deleted successfully!`);
	}

	private async getContentDetails(contentName?: string, options?: ContentOptions): Promise<{ name: string; type: string }> {
		let name = contentName;
		let type = options?.type || 'page';

		if (!name) {
			const answers = await inquirer.prompt([
				{
					type: 'input',
					name: 'name',
					message: 'What is the content name?',
					validate: (input: string) => {
						if (!input.trim()) {
							return 'Content name is required';
						}
						if (!/^[a-zA-Z0-9-]+$/.test(input)) {
							return 'Content name must contain only letters, numbers, and hyphens';
						}
						return true;
					}
				},
				{
					type: 'list',
					name: 'type',
					message: 'What type of content?',
					choices: [
						{ name: 'Page', value: 'page' },
						{ name: 'Blog Post', value: 'post' },
						{ name: 'Case Study', value: 'case-study' },
						{ name: 'Project', value: 'project' }
					],
					default: type
				}
			]);

			name = answers.name;
			type = answers.type;
		}

		return { name, type };
	}

	private async gatherContentDetails(type: string, name: string, options?: ContentOptions, existingInfo?: any): Promise<any> {
		const answers = await inquirer.prompt([
			{
				type: 'input',
				name: 'title',
				message: 'What is the content title?',
				default: existingInfo?.title || name.charAt(0).toUpperCase() + name.slice(1).replace(/-/g, ' '),
				validate: (input: string) => input.trim() || 'Title is required'
			},
			{
				type: 'input',
				name: 'description',
				message: 'What is the content description?',
				default: existingInfo?.description || ''
			},
			{
				type: 'list',
				name: 'category',
				message: 'What category?',
				choices: [
					'General',
					'Technology',
					'Business',
					'Design',
					'Marketing',
					'Other'
				],
				default: existingInfo?.category || 'General'
			},
			{
				type: 'input',
				name: 'tags',
				message: 'What tags? (comma-separated)',
				default: existingInfo?.tags?.join(', ') || '',
				filter: (input: string) => input.split(',').map(tag => tag.trim()).filter(Boolean)
			},
			{
				type: 'confirm',
				name: 'published',
				message: 'Publish this content?',
				default: existingInfo?.published !== false
			}
		]);

		return {
			...answers,
			slug: options?.slug || name.toLowerCase().replace(/\s+/g, '-'),
			components: options?.components ? options.components.split(',').map(c => c.trim()) : [],
			template: options?.template || 'default',
			featured: options?.featured || false
		};
	}

	private getContentPath(type: string, name: string, details: any): string {
		switch (type) {
			case 'page':
				return join(process.cwd(), 'src/routes', `${name}.svelte`);
			case 'post':
				return join(process.cwd(), 'src/content', 'blog', `${name}.md`);
			case 'case-study':
				return join(process.cwd(), 'src/content', 'case-studies', `${name}.md`);
			case 'project':
				return join(process.cwd(), 'src/content', 'projects', `${name}.md`);
			default:
				return join(process.cwd(), 'src/content', type, `${name}.md`);
		}
	}

	private async createContentStructure(type: string, name: string, details: any, contentPath: string): Promise<void> {
		// Ensure directory exists
		const { ensureDirectory } = await import('../../utils/filesystem.js');
		ensureDirectory(join(contentPath, '..'));
	}

	private async generateContentFiles(type: string, name: string, details: any, contentPath: string): Promise<void> {
		// Generate content based on type
		let content = '';

		switch (type) {
			case 'page':
				content = this.generatePageContent(name, details);
				break;
			case 'post':
			case 'case-study':
			case 'project':
				content = this.generateMarkdownContent(name, details);
				break;
		}

		const { writeFile } = await import('../../utils/filesystem.js');
		writeFile(contentPath, content);
	}

	private generatePageContent(name: string, details: any): string {
		return `<script>
  export let title = '${details.title}';
</script>

<svelte:head>
  <title>{title}</title>
  <meta name="description" content="${details.description}" />
</svelte:head>

<main class="container mx-auto px-4 py-8">
  <h1 class="text-4xl font-bold mb-4">{title}</h1>
  <p class="text-lg text-gray-600 mb-8">${details.description}</p>

  <!-- Add your content here -->
</main>`;
	}

	private generateMarkdownContent(name: string, details: any): string {
		return `---
title: "${details.title}"
description: "${details.description}"
category: "${details.category}"
tags: [${details.tags.map(tag => `"${tag}"`).join(', ')}]
published: ${details.published}
date: "${new Date().toISOString()}"
---

# ${details.title}

${details.description}

<!-- Add your content here -->`;
	}

	private async updateContentFiles(type: string, name: string, details: any, contentPath: string): Promise<void> {
		// Update content files with new details
		await this.generateContentFiles(type, name, details, contentPath);
	}

	private async deleteContentFiles(type: string, name: string, contentPath: string): Promise<void> {
		const { deletePath } = await import('../../utils/filesystem.js');
		deletePath(contentPath);
	}

	private async updateProjectConfiguration(type: string, name: string, details: any): Promise<void> {
		// Update project configuration to include new content
		// This would update package.json or a content configuration file
	}

	private async removeFromProjectConfiguration(type: string, name: string): Promise<void> {
		// Remove content from project configuration
	}

	private async getContentList(type: string): Promise<any[]> {
		// Return list of content items
		// This would scan the content directories
		return [];
	}

	private async getContentInfo(name: string, type: string): Promise<any | null> {
		// Return content information
		return null;
	}

	private showContentNextSteps(type: string, name: string, contentPath: string): void {
		this.info('\n📋 Next steps:');
		this.info(`  Edit the content at: ${contentPath}`);
		this.info('  Customize the content as needed');

		if (type === 'page') {
			this.info('  Add navigation links if needed');
		}

		this.info('  Test the content in development');
	}
}

/**
 * Legacy function for backward compatibility
 */
export async function content(action: string, contentName?: string, options: ContentOptions = {}): Promise<void> {
	const command = new ContentCommand();
	await command.run(options, action, contentName);
}