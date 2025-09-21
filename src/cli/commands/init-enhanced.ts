import inquirer from 'inquirer';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { BaseCommand, CommandOptions } from '../base-command.js';
import { TemplateService } from '../../services/template-service.js';
import { ConfigurationService } from '../../services/configuration.service.js';
import { DaisyUIService } from '../../services/daisyui-service.js';
import { HealthService } from '../../services/health-service.js';

export interface InitOptions extends CommandOptions {
	template?: string;
	dir?: string;
	skipInstall?: boolean;
	skipGit?: boolean;
	theme?: string;
	components?: string;
	port?: string;
	packageManager?: string;
	nonInteractive?: boolean;
	force?: boolean;
	skipDependencyCheck?: boolean;
	allowIncompatibleDeps?: boolean;
}

export class InitCommand extends BaseCommand {
	private templateService: TemplateService;
	private configService: ConfigurationService;
	private daisyUIService: DaisyUIService;
	private healthService: HealthService;

	constructor() {
		super();
		this.templateService = new TemplateService();
		this.configService = new ConfigurationService();
		this.daisyUIService = new DaisyUIService(this.configService);
		this.healthService = new HealthService(this.configService, this.daisyUIService);
	}

	async execute(options: InitOptions, projectName?: string): Promise<void> {
		this.info('🚀 Initializing WebKit project...');

		let selectedTemplateName = options.template || 'base';
		const targetDir = options.dir || '.';

		// Validate and get project name
		const validatedProjectName = await this.getProjectName(projectName, options);

		// Get and validate template
		selectedTemplateName = await this.getTemplate(selectedTemplateName, options);

		const projectPath = join(process.cwd(), targetDir, validatedProjectName);

		this.info(`📁 Project: ${validatedProjectName}`);
		this.info(`📋 Template: ${selectedTemplateName}`);
		this.info(`📍 Target: ${projectPath}`);

		// Check if directory exists
		await this.checkExistingDirectory(projectPath, validatedProjectName, options);

		// Create project configuration
		const projectConfig = this.createProjectConfig(validatedProjectName, selectedTemplateName, options);

		// Validate configuration
		this.validateProjectConfiguration(projectConfig);

		// Run health checks
		await this.runHealthChecks(projectConfig);

		// Initialize project
		await this.initializeProject(validatedProjectName, selectedTemplateName, projectConfig, projectPath, options);

		this.success('✅ Project initialized successfully!');
		this.info(`📂 Project created at: ${projectPath}`);
		this.info('🔧 Available commands:');
		this.info('  webkit deps list     - Show project dependencies');
		this.info('  webkit deps add      - Add new dependency');
		this.info('  webkit template list - Show available templates');
		this.info('  webkit add <component> - Add component to project');

		// Show next steps
		this.showNextSteps(validatedProjectName, options.skipInstall);
	}

	private async getProjectName(projectName?: string, options?: InitOptions): Promise<string> {
		if (!projectName) {
			if (options?.nonInteractive) {
				throw new Error('Project name is required in non-interactive mode. Use --project-name <name>');
			}

			const answers = await inquirer.prompt([
				{
					type: 'input',
					name: 'projectName',
					message: 'What is your project name?',
					validate: (input: string) => {
						if (!input.trim()) {
							return 'Project name is required. Example: my-awesome-project';
						}
						if (!/^[a-zA-Z][a-zA-Z0-9-]*$/.test(input)) {
							return 'Project name must start with a letter and contain only letters, numbers, and hyphens.';
						}
						if (input.length > 50) {
							return 'Project name must be less than 50 characters long';
						}
						if (['webkit', 'node', 'npm', 'bun'].includes(input.toLowerCase())) {
							return 'Project name conflicts with reserved names. Please choose a different name';
						}
						return true;
					},
				},
			]);
			return answers.projectName;
		}
		return projectName;
	}

	private async getTemplate(templateName: string, options?: InitOptions): Promise<string> {
		if (options?.template) {
			return templateName;
		}

		const templates = this.templateService.getTemplates();

		if (options?.nonInteractive) {
			return 'base';
		}

		const answers = await inquirer.prompt([
			{
				type: 'list',
				name: 'selectedTemplate',
				message: 'Which template would you like to use?',
				choices: templates.map(t => ({
					name: `${t.name} - ${t.description}`,
					value: t.name.toLowerCase().replace(/\s+/g, '-')
				})),
				default: 'base'
			},
		]);

		return answers.selectedTemplate;
	}

	private async checkExistingDirectory(projectPath: string, projectName: string, options?: InitOptions): Promise<void> {
		if (existsSync(projectPath) && !options?.force) {
			this.warn(`Project directory already exists: ${projectPath}`);

			if (options?.nonInteractive) {
				throw new Error(`Directory ${projectName} already exists. Use --force to overwrite.`);
			}

			const { overwrite } = await inquirer.prompt([
				{
					type: 'confirm',
					name: 'overwrite',
					message: `Directory ${projectName} already exists. Overwrite?`,
					default: false,
				},
			]);

			if (!overwrite) {
				this.info('Project initialization cancelled.');
				process.exit(0);
			}
		}
	}

	private createProjectConfig(projectName: string, template: string, options?: InitOptions) {
		return {
			projectName,
			template,
			theme: options?.theme || 'light',
			components: options?.components ? options.components.split(',').map(c => c.trim()) : [],
			port: options?.port || '5173',
			packageManager: options?.packageManager || 'bun',
			skipInstall: options?.skipInstall || false,
			skipGit: options?.skipGit || false,
			force: options?.force || false
		};
	}

	private validateProjectConfiguration(config: any): void {
		const validation = this.configService.validateConfiguration(config);
		if (!validation.valid) {
			throw new Error(`Configuration validation failed: ${validation.errors.join(', ')}`);
		}
	}

	private async runHealthChecks(config: any): Promise<void> {
		const daisyUIHealth = await this.healthService.checkDaisyUIHealth(config);
		if (daisyUIHealth.score < 0.8) {
			this.warn('Daisy UI configuration has some issues:');
			daisyUIHealth.issues.forEach(issue => {
				this.warn(`   - ${issue}`);
			});
		}
	}

	private async initializeProject(
		projectName: string,
		templateName: string,
		config: any,
		projectPath: string,
		options?: InitOptions
	): Promise<void> {
		this.step(1, 3, 'Creating project structure...');

		// Generate Daisy UI configuration
		const daisyUIConfig = await this.daisyUIService.generateConfiguration(config);

		this.step(2, 3, 'Applying template...');

		// Initialize project with template
		await this.templateService.initializeProject(projectName, templateName, {
			...config,
			daisyUI: daisyUIConfig,
			targetDir: options?.dir || '.',
			skipInstall: options?.skipInstall,
			skipGit: options?.skipGit,
			force: options?.force
		});

		this.step(3, 3, 'Finalizing setup...');
	}

	private showNextSteps(projectName: string, skipInstall?: boolean): void {
		this.info('\n📋 Next steps:');
		this.info(`  cd ${projectName}`);

		if (skipInstall) {
			this.info('  bun install');
		}

		this.info('  bun run dev');
		this.info('  bun run build');
	}
}

/**
 * Legacy function for backward compatibility
 */
export async function init(projectName?: string, options: InitOptions = {}): Promise<void> {
	const command = new InitCommand();
	await command.run(options, projectName);
}