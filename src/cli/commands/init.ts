import chalk from 'chalk';
import inquirer from 'inquirer';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { TemplateService } from '../../services/template-service.js';
import { ConfigurationService } from '../../services/config-service.js';
import { DaisyUIService } from '../../services/daisyui-service.js';
import { HealthService } from '../../services/health-service.js';
import { AssumedDefaults } from '../../cli/enhanced/defaults.js';
import { ProjectConfiguration } from '../../cli/enhanced/project-config.js';
import { ErrorHandler, ERROR_CODES } from '../../utils/error-handler.js';
import { enhancedErrorHandler, type ErrorContext } from '../../utils/enhanced-error-handler.js';
import { ProgressFeedback } from '../../utils/progress-feedback.js';
import { RetryHelper } from '../../utils/retry-helper.js';
import { LoggingService, LogCategory } from '../../services/logging.service.js';

/**
 * Initialize a new WebKit project
 * @param projectName Name of the project to create
 * @param options Command options
 */
export async function init(projectName?: string, options: any = {}) {
	const templateService = new TemplateService();
	const configService = new ConfigurationService({
		skipDependencyCheck: options.skipDependencyCheck,
		allowIncompatibleDeps: options.allowIncompatibleDeps
	});
	const daisyUIService = new DaisyUIService(configService);
	const healthService = new HealthService(configService, daisyUIService);
	const assumedDefaults = new AssumedDefaults();
	const loggingService = new LoggingService({
		enableStructured: true,
		enablePerformanceTracking: true,
		environment: process.env.NODE_ENV || 'development'
	});

	const startTime = Date.now();
	let selectedTemplateName: string = options.template || assumedDefaults.template;

	loggingService.logCommand('init', true, undefined, {
		category: LogCategory.COMMAND,
		metadata: {
			projectName,
			options,
			calledWithProjectName: !!projectName
		}
	});

	try {
		// Get available templates with retry logic
		loggingService.debug('Fetching available templates', {
			category: LogCategory.CONFIG,
			metadata: {
				action: 'list_templates'
			}
		});

		const templates = await RetryHelper.withRetry(
			() => Promise.resolve(templateService.getTemplates()),
			{
				context: 'template listing',
				onRetry: (error, attempt) => {
					console.warn(chalk.yellow(`⚠️ Retry ${attempt}/3 for template listing: ${error.message}`));
					loggingService.warn(`Retry ${attempt}/3 for template listing: ${error.message}`, {
						category: LogCategory.NETWORK,
						metadata: {
							attempt,
							error: error.message,
							context: 'template_listing'
						}
					});
				}
			}
		);

		loggingService.debug(`Found ${templates.length} available templates`, {
			category: LogCategory.CONFIG,
			metadata: {
				templateCount: templates.length,
				templates: templates.map(t => t.name)
			}
		});

		// Create project configuration with assumed defaults
		const projectConfig = configService.createProjectConfig({
			projectName,
			template: options.template || assumedDefaults.template,
			theme: options.theme || assumedDefaults.theme,
			components: options.components ? options.components.split(',').map((c: string) => c.trim()) : assumedDefaults.components,
			port: options.port || assumedDefaults.port,
			packageManager: options.packageManager || assumedDefaults.packageManager,
			skipInstall: options.skipInstall || false,
			skipGit: options.skipGit || false,
			force: options.force || false
		});

		// Prompt for project name if not provided (non-interactive mode)
		if (!projectName) {
			if (options.nonInteractive) {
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
							return 'Project name must start with a letter and contain only letters, numbers, and hyphens. Example: my-project-123';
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
			projectName = answers.projectName;
			projectConfig.projectName = projectName;
		}

		// Select template if not provided (non-interactive mode)
		selectedTemplateName = options.template ||
			(options.nonInteractive ? assumedDefaults.template :
				(await inquirer.prompt([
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
						default: assumedDefaults.template
					},
				])).selectedTemplate);

		projectConfig.template = selectedTemplateName;

		const targetDir = options.dir || '.';
		const projectPath = join(process.cwd(), targetDir, projectName!);

		console.log(chalk.blue('🚀 Initializing WebKit project...'));
		console.log(chalk.cyan(`📁 Project: ${projectName}`));
		console.log(chalk.cyan(`📋 Template: ${selectedTemplateName}`));
		console.log(chalk.cyan(`📍 Target: ${projectPath}`));

		loggingService.info(`Initializing WebKit project: ${projectName}`, {
			category: LogCategory.USER_ACTION,
			metadata: {
				projectName,
				selectedTemplateName,
				projectPath,
				options
			}
		});

		// Check if directory already exists
		if (existsSync(projectPath) && !options.force) {
			loggingService.warn(`Project directory already exists: ${projectPath}`, {
				category: LogCategory.FILE_SYSTEM,
				metadata: {
					projectPath,
					exists: true
				}
			});

			const { overwrite } = await inquirer.prompt([
				{
					type: 'confirm',
					name: 'overwrite',
					message: `Directory ${projectName} already exists. Overwrite?`,
					default: false,
				},
			]);

			if (!overwrite) {
				loggingService.info('Project initialization cancelled by user', {
					category: LogCategory.USER_ACTION,
					metadata: {
						projectName,
						reason: 'directory_exists'
					}
				});
				console.log(chalk.yellow('Project initialization cancelled.'));
				return;
			}

			loggingService.info('User chose to overwrite existing directory', {
				category: LogCategory.USER_ACTION,
				metadata: {
					projectName,
					action: 'overwrite'
				}
			});
		}

		// Validate configuration and run health checks
		loggingService.info('Validating project configuration', {
			category: LogCategory.CONFIG,
			metadata: {
				projectName,
				selectedTemplateName
			}
		});

		const validation = configService.validateConfiguration(projectConfig);
		if (!validation.valid) {
			throw new Error(`Configuration validation failed: ${validation.errors.join(', ')}`);
		}

		// Run Daisy UI health checks
		const daisyUIHealth = await healthService.checkDaisyUIHealth(projectConfig);
		if (daisyUIHealth.score < 0.8) {
			console.warn(chalk.yellow('⚠️  Daisy UI configuration has some issues:'));
			daisyUIHealth.issues.forEach(issue => {
				console.warn(chalk.gray(`   - ${issue}`));
			});
		}

		// Generate Daisy UI configuration
		const daisyUIConfig = await daisyUIService.generateConfiguration(projectConfig);

		// Initialize project with enhanced configuration
		loggingService.info('Starting project initialization with enhanced configuration', {
			category: LogCategory.WORKFLOW,
			metadata: {
				projectName,
				selectedTemplateName,
				hasDaisyUI: daisyUIConfig.enabled
			}
		});

		const enhancedProjectConfig = await ProgressFeedback.withProgress(
			async () => {
				return await RetryHelper.withRetry(
					() => templateService.initializeProject(
						projectName!,
						selectedTemplateName,
						{
							...projectConfig,
							daisyUI: daisyUIConfig,
							targetDir,
							skipInstall: options.skipInstall,
							skipGit: options.skipGit,
							force: options.force
						}
					),
					{
						context: 'project initialization',
						onRetry: (error, attempt) => {
							console.warn(chalk.yellow(`⚠️ Retry ${attempt}/3 for project initialization: ${error.message}`));
						}
					}
				);
			},
			'Creating WebKit project with Daisy UI',
			{
				steps: ['Validating template', 'Creating directory structure', 'Configuring Daisy UI', 'Copying files', 'Installing dependencies', 'Finalizing setup']
			}
		);

		console.log(chalk.green(`✅ Project initialized successfully!`));
		console.log(chalk.cyan(`📂 Project created at: ${projectPath}`));

		if (daisyUIConfig.enabled) {
			console.log(chalk.cyan(`🎨 Daisy UI configured with theme: ${daisyUIConfig.theme}`));
		}

		const executionTime = Date.now() - startTime;
		loggingService.logCommand('init', true, executionTime, {
			category: LogCategory.COMMAND,
			metadata: {
				projectName,
				selectedTemplateName,
				projectPath,
				executionTime,
				daisyUIEnabled: daisyUIConfig.enabled,
				daisyUITheme: daisyUIConfig.theme,
				options
			}
		});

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
		const executionTime = Date.now() - startTime;
		loggingService.error('Project initialization failed', {
			category: LogCategory.COMMAND,
			metadata: {
				projectName,
				selectedTemplateName,
				executionTime,
				error: error instanceof Error ? error.message : 'Unknown error',
				stackTrace: error instanceof Error ? error.stack : undefined,
				options
			}
		});

		// Use enhanced error handling with recovery options
		const errorContext: ErrorContext = {
			operation: 'init',
			component: projectName || 'unknown',
			severity: 'high',
			userAction: 'Create new WebKit project',
			recoverySteps: [
				'Check if directory exists and use --force to overwrite',
				'Verify template availability with: webkit template list',
				'Check system requirements and permissions',
				'Try with different template: webkit init --template minimal'
			],
			metadata: {
				projectName,
				template: options.template,
				directory: options.dir,
				timestamp: new Date().toISOString()
			}
		};

		const recovered = await enhancedErrorHandler.handleError(error as Error, errorContext);

		if (!recovered) {
			process.exit(1);
		}
	}
}