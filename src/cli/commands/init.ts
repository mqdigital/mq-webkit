import chalk from 'chalk';
import inquirer from 'inquirer';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { TemplateService } from '../../services/template-service.js';

/**
 * Initialize a new WebKit project
 * @param projectName Name of the project to create
 * @param options Command options
 */
export async function init(projectName?: string, options: any = {}) {
	const templateService = new TemplateService();

	try {
		// Get available templates
		const templates = templateService.getTemplates();

		// Prompt for project name if not provided
		if (!projectName) {
			const answers = await inquirer.prompt([
				{
					type: 'input',
					name: 'projectName',
					message: 'What is your project name?',
					validate: (input: string) => {
						if (!input.trim()) {
							return 'Project name is required';
						}
						if (!/^[a-zA-Z][a-zA-Z0-9-]*$/.test(input)) {
							return 'Project name must start with a letter and contain only alphanumeric characters and hyphens';
						}
						return true;
					},
				},
			]);
			projectName = answers.projectName;
		}

		// Select template if not provided
		let templateName = options.template || 'base';
		if (!options.template) {
			const { selectedTemplate } = await inquirer.prompt([
				{
					type: 'list',
					name: 'selectedTemplate',
					message: 'Which template would you like to use?',
					choices: templates.map(t => {
						let value;
						if (t.name === 'Base WebKit Project') value = 'base';
						else if (t.name === 'CMS WebKit Project') value = 'cms';
						else if (t.name === 'Modern WebKit Project') value = 'modern';
						else value = t.name.toLowerCase().replace(/\s+/g, '-');
						return {
							name: `${t.name} - ${t.description}`,
							value
						};
					}),
					default: 'base'
				},
			]);
			templateName = selectedTemplate;
		}

		const targetDir = options.dir || '.';
		const projectPath = join(process.cwd(), targetDir, projectName!);

		console.log(chalk.blue('🚀 Initializing WebKit project...'));
		console.log(chalk.cyan(`📁 Project: ${projectName}`));
		console.log(chalk.cyan(`📋 Template: ${templateName}`));
		console.log(chalk.cyan(`📍 Target: ${projectPath}`));

		// Check if directory already exists
		if (existsSync(projectPath) && !options.force) {
			const { overwrite } = await inquirer.prompt([
				{
					type: 'confirm',
					name: 'overwrite',
					message: `Directory ${projectName} already exists. Overwrite?`,
					default: false,
				},
			]);

			if (!overwrite) {
				console.log(chalk.yellow('Project initialization cancelled.'));
				return;
			}
		}

		// Initialize project
		const projectConfig = await templateService.initializeProject(
			projectName!,
			templateName,
			{
				targetDir,
				skipInstall: options.skipInstall,
				skipGit: options.skipGit,
				force: options.force
			}
		);

		console.log(chalk.green(`✅ Project initialized successfully!`));
		console.log(chalk.cyan(`📂 Project created at: ${projectPath}`));

		// Next steps
		console.log(chalk.blue('\n📋 Next steps:'));
		console.log(chalk.gray(`  cd ${projectName}`));

		if (options.skipInstall) {
			console.log(chalk.gray('  bun install'));
		}

		console.log(chalk.gray('  bun run dev'));
		console.log(chalk.gray('  bun run build'));

		console.log(chalk.blue('\n🔧 Available commands:'));
		console.log(chalk.gray('  webkit deps list     - Show project dependencies'));
		console.log(chalk.gray('  webkit deps add      - Add new dependency'));
		console.log(chalk.gray('  webkit template list - Show available templates'));
		console.log(chalk.gray('  webkit add <component> - Add component to project'));

	} catch (error) {
		console.error(chalk.red('❌ Error initializing project:'));
		console.error(chalk.red(error instanceof Error ? error.message : String(error)));
		process.exit(1);
	}
}