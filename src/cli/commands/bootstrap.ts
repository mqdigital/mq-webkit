import chalk from 'chalk';
import inquirer from 'inquirer';
import { existsSync, mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { homedir } from 'node:os';
import { execSync } from 'node:child_process';
import { TemplateService } from '../../services/template-service.js';
import { ConfigurationService } from '../../services/configuration.service.js';
import { DaisyUIService } from '../../services/daisyui-service.js';
import { HealthService } from '../../services/health-service.js';
import { LoggingService, LogCategory } from '../../services/logging.service.js';
import { ErrorHandler } from '../../utils/error-handler.js';
import { RetryHelper } from '../../utils/retry-helper.js';
import { ProgressFeedback } from '../../utils/progress-feedback.js';

/**
 * Bootstrap command for quick project setup
 * @param projectName Name of the project to create
 * @param options Command options
 */
export async function bootstrap(projectName?: string, options: any = {}) {
	const templateService = new TemplateService();
	const configService = new ConfigurationService();
	const daisyUIService = new DaisyUIService(configService);
	const healthService = new HealthService(configService, daisyUIService);
	const loggingService = new LoggingService({
		enableStructured: true,
		enablePerformanceTracking: true,
		environment: process.env.NODE_ENV || 'development'
	});

	const startTime = Date.now();

	loggingService.logCommand('bootstrap', true, undefined, {
		category: LogCategory.COMMAND,
		metadata: {
			projectName,
			options,
			calledWithProjectName: !!projectName,
			nonInteractive: !!options.nonInteractive
		}
	});

	try {
		// Validate environment for non-interactive mode
		if (options.nonInteractive && !projectName) {
			throw new Error('Project name is required in non-interactive mode. Use --project-name <name>');
		}

		// Create bootstrap configuration
		const bootstrapConfig = await createBootstrapConfig(projectName, options, loggingService);

		console.log(chalk.blue('🚀 Bootstrapping WebKit Project...'));
		console.log(chalk.cyan(`📁 Project: ${bootstrapConfig.projectName}`));
		console.log(chalk.cyan(`📋 Template: ${bootstrapConfig.template}`));
		console.log(chalk.cyan(`🎨 Theme: ${bootstrapConfig.theme}`));

		// Bootstrap with enhanced error handling and progress
		const projectPath = await ProgressFeedback.withProgress(
			async () => {
				return await RetryHelper.withRetry(
					() => executeBootstrap(bootstrapConfig, templateService, configService, daisyUIService, healthService, loggingService, options),
					{
						context: 'project bootstrap',
						maxRetries: options.nonInteractive ? 1 : 3,
						onRetry: (error, attempt) => {
							console.warn(chalk.yellow(`⚠️ Retry ${attempt}/3 for bootstrap: ${error.message}`));
							loggingService.warn(`Retry ${attempt}/3 for bootstrap: ${error.message}`, {
								category: LogCategory.WORKFLOW,
								metadata: {
									attempt,
									error: error.message,
									context: 'bootstrap'
								}
							});
						}
					}
				);
			},
			'Bootstrapping WebKit project',
			{
				steps: [
					'Validating configuration',
					'Creating project structure',
					'Setting up WebKit CLI',
					'Configuring Daisy UI',
					'Installing dependencies',
					'Running health checks',
					'Finalizing setup'
				]
			}
		);

		console.log(chalk.green(`✅ Project bootstrapped successfully!`));
		console.log(chalk.cyan(`📍 Location: ${projectPath}`));

		const executionTime = Date.now() - startTime;
		loggingService.logCommand('bootstrap', true, executionTime, {
			category: LogCategory.COMMAND,
			metadata: {
				projectName: bootstrapConfig.projectName,
				template: bootstrapConfig.template,
				projectPath,
				executionTime,
				theme: bootstrapConfig.theme,
				nonInteractive: options.nonInteractive,
				options
			}
		});

		// Show next steps
		showNextSteps(bootstrapConfig.projectName, projectPath, bootstrapConfig);

	} catch (error) {
		const executionTime = Date.now() - startTime;
		loggingService.error('Bootstrap failed', {
			category: LogCategory.COMMAND,
			metadata: {
				projectName,
				executionTime,
				error: error instanceof Error ? error.message : 'Unknown error',
				stackTrace: error instanceof Error ? error.stack : undefined,
				nonInteractive: options.nonInteractive,
				options
			}
		});

		const formattedError = ErrorHandler.formatError(error as Error, {
			context: 'Project bootstrap',
			code: 'BOOTSTRAP_FAILED'
		});
		ErrorHandler.showError(formattedError);
		process.exit(1);
	}
}

/**
 * Create bootstrap configuration
 */
async function createBootstrapConfig(
	projectName: string | undefined,
	options: any,
	loggingService: LoggingService
): Promise<BootstrapConfig> {
	// Set defaults
	const config: BootstrapConfig = {
		projectName: projectName || 'webkit-project',
		template: options.template || 'base',
		theme: options.theme || 'light',
		components: options.components ? options.components.split(',').map((c: string) => c.trim()) : ['navigation', 'hero', 'footer'],
		port: options.port || 3000,
		packageManager: options.packageManager || 'bun',
		skipInstall: options.skipInstall || false,
		skipGit: options.skipGit || false,
		force: options.force || false,
		nonInteractive: options.nonInteractive || false,
		webkitSetup: {
			enabled: true,
			includeCli: true,
			addToDevDependencies: true,
			setupScripts: true
		}
	};

	// Interactive configuration if not in non-interactive mode
	if (!options.nonInteractive) {
		if (!projectName) {
			const { name } = await inquirer.prompt([
				{
					type: 'input',
					name: 'name',
					message: 'Project name:',
					default: 'webkit-project',
					validate: (input: string) => {
						if (!input.trim()) {
							return 'Project name is required';
						}
						if (!/^[a-zA-Z][a-zA-Z0-9-]*$/.test(input)) {
							return 'Project name must start with a letter and contain only letters, numbers, and hyphens';
						}
						return true;
					}
				}
			]);
			config.projectName = name;
		}

		const { template } = await inquirer.prompt([
			{
				type: 'list',
				name: 'template',
				message: 'Choose a template:',
				choices: [
					{ name: 'Base - Minimal WebKit project', value: 'base' },
					{ name: 'Modern - Feature-rich WebKit project', value: 'modern' },
					{ name: 'CMS - WebKit with Payload CMS', value: 'cms' }
				],
				default: config.template
			}
		]);
		config.template = template;

		const { theme } = await inquirer.prompt([
			{
				type: 'list',
				name: 'theme',
				message: 'Choose a theme:',
				choices: [
					{ name: 'Light', value: 'light' },
					{ name: 'Dark', value: 'dark' },
					{ name: 'Corporate', value: 'corporate' },
					{ name: 'Modern', value: 'modern' }
				],
				default: config.theme
			}
		]);
		config.theme = theme;

		const { includeWebKit } = await inquirer.prompt([
			{
				type: 'confirm',
				name: 'includeWebKit',
				message: 'Include WebKit CLI setup in the project?',
				default: true
			}
		]);
		config.webkitSetup.enabled = includeWebKit;
	}

	loggingService.info('Bootstrap configuration created', {
		category: LogCategory.CONFIG,
		metadata: {
			...config,
			options
		}
	});

	return config;
}

/**
 * Execute bootstrap process
 */
async function executeBootstrap(
	config: BootstrapConfig,
	templateService: TemplateService,
	configService: ConfigurationService,
	daisyUIService: DaisyUIService,
	healthService: HealthService,
	loggingService: LoggingService,
	options: any = {}
): Promise<string> {
	const targetDir = options.dir || '.';
	const projectPath = join(process.cwd(), targetDir, config.projectName);

	// Check if directory exists
	if (existsSync(projectPath) && !config.force) {
		throw new Error(`Directory ${projectPath} already exists. Use --force to overwrite.`);
	}

	// Create project directory structure
	mkdirSync(projectPath, { recursive: true });

	// Initialize basic project structure
	await createProjectStructure(projectPath, config);

	// Setup WebKit CLI in the project
	if (config.webkitSetup.enabled) {
		await setupWebKitCLI(projectPath, config, loggingService);
	}

	// Generate Daisy UI configuration
	const daisyUIConfig = await daisyUIService.generateConfiguration(config);
	await generateProjectConfigs(projectPath, config, daisyUIConfig, daisyUIService);

	// Install dependencies if not skipped
	if (!config.skipInstall) {
		await installDependencies(projectPath, config.packageManager, loggingService);
	}

	// Initialize git if not skipped
	if (!config.skipGit) {
		await initializeGit(projectPath, loggingService);
	}

	// Run health checks
	const healthReport = await healthService.checkProjectHealth(config);
	if (healthReport.overall !== 'healthy') {
		loggingService.warn('Bootstrap completed with health issues', {
			category: LogCategory.HEALTH,
			metadata: {
				healthReport: healthReport.overall,
				issues: healthReport.summary.errors + healthReport.summary.warnings
			}
		});
	}

	return projectPath;
}

/**
 * Create basic project structure
 */
async function createProjectStructure(projectPath: string, config: BootstrapConfig): Promise<void> {
	const dirs = [
		'src',
		'src/lib',
		'src/lib/components',
		'src/routes',
		'src/styles',
		'tests',
		'docs',
		'scripts'
	];

	// Create directories
	for (const dir of dirs) {
		mkdirSync(join(projectPath, dir), { recursive: true });
	}

	// Create package.json
	const packageJson = {
		name: config.projectName,
		version: '0.1.0',
		private: true,
		scripts: {
			dev: `${config.packageManager === 'npm' ? 'npm run' : config.packageManager} dev`,
			build: `${config.packageManager === 'npm' ? 'npm run' : config.packageManager} build`,
			preview: `${config.packageManager === 'npm' ? 'npm run' : config.packageManager} preview`,
			test: 'vitest',
			lint: `${config.packageManager === 'npm' ? 'npm run' : config.packageManager} format:check`,
			'format:check': 'ultracite --check',
			'format:write': 'ultracite',
			typecheck: 'svelte-kit sync && svelte-check --tsconfig ./tsconfig.json'
		},
		devDependencies: {},
		dependencies: {},
		type: 'module'
	};

	// Add basic SvelteKit dependencies
	packageJson.dependencies = {
		'@sveltejs/kit': '^2.0.0',
		'svelte': '^4.0.0',
		'tailwindcss': '^3.3.0',
		'daisyui': '^4.0.0'
	};

	packageJson.devDependencies = {
		'@sveltejs/adapter-auto': '^2.0.0',
		'vite': '^5.0.0',
		'autoprefixer': '^10.4.0',
		'postcss': '^8.4.0',
		'svelte-check': '^3.6.0',
		'tslib': '^2.6.0',
		'typescript': '^5.0.0',
		'vitest': '^1.0.0',
		'ultracite': '^0.1.0'
	};

	writeFileSync(join(projectPath, 'package.json'), JSON.stringify(packageJson, null, 2));
}

/**
 * Setup WebKit CLI in the project
 */
async function setupWebKitCLI(projectPath: string, config: BootstrapConfig, loggingService: LoggingService): Promise<void> {
	console.log(chalk.blue('🔧 Setting up WebKit CLI...'));

	// Create webkit.config.json
	const webkitConfig = {
		name: config.projectName,
		version: '0.1.0',
		theme: config.theme,
		components: config.components,
		template: config.template,
		webkit: {
			cli: {
				enabled: true,
				version: '1.0.0',
				scripts: {
					bootstrap: 'webkit bootstrap',
					config: 'webkit config',
					theme: 'webkit theme',
					dev: 'webkit dev',
					build: 'webkit build'
				}
			}
		},
		created: new Date().toISOString()
	};

	writeFileSync(join(projectPath, 'webkit.config.json'), JSON.stringify(webkitConfig, null, 2));

	// Add WebKit CLI package if requested
	if (config.webkitSetup.addToDevDependencies) {
		try {
			execSync(`${config.packageManager} add @webkit/cli --save-dev`, {
				cwd: projectPath,
				stdio: 'inherit'
			});
			console.log(chalk.green('✅ WebKit CLI package added'));
		} catch (error) {
			console.log(chalk.yellow('⚠️ Could not add @webkit/cli package'));
			console.log(chalk.yellow('You can add it manually later: npm add @webkit/cli --save-dev'));
		}
	}

	// Create setup scripts if requested
	if (config.webkitSetup.setupScripts) {
		const scriptsDir = join(projectPath, 'scripts');
		mkdirSync(scriptsDir, { recursive: true });

		// Setup script
		const setupScript = `#!/usr/bin/env node
/**
 * WebKit project setup script
 */

console.log('🚀 Setting up WebKit project...');

// Run initial setup commands
const { execSync } = require('child_process');

try {
	// Install dependencies
	console.log('📦 Installing dependencies...');
	execSync('npm install', { stdio: 'inherit' });

	// Setup theme
	console.log('🎨 Setting up theme...');
	execSync('webkit theme apply light', { stdio: 'inherit' });

	// Validate configuration
	console.log('🔍 Validating configuration...');
	execSync('webkit config validate', { stdio: 'inherit' });

	console.log('✅ WebKit project setup complete!');
} catch (error) {
	console.error('❌ Setup failed:', error.message);
	process.exit(1);
}
`;

		writeFileSync(join(scriptsDir, 'setup.js'), setupScript);

		// Update package.json scripts
		const packageJsonPath = join(projectPath, 'package.json');
		const packageJson = JSON.parse(readFileSync(packageJsonPath, 'utf8'));
		packageJson.scripts.setup = 'node scripts/setup.js';
		writeFileSync(packageJsonPath, JSON.stringify(packageJson, null, 2));
	}

	loggingService.info('WebKit CLI setup completed', {
		category: LogCategory.INSTALLATION,
		metadata: {
			projectPath,
			config
		}
	});
}

/**
 * Generate project configurations
 */
async function generateProjectConfigs(
	projectPath: string,
	config: BootstrapConfig,
	daisyUIConfig: any,
	daisyUIService: DaisyUIService
): Promise<void> {
	// Generate Tailwind config
	const tailwindConfig = await daisyUIService.generateTailwindConfig(config);
	writeFileSync(join(projectPath, 'tailwind.config.js'), `/** @type {import('tailwindcss').Config} */
export default ${JSON.stringify(tailwindConfig, null, 2)};`);

	// Generate CSS imports
	const cssImports = await daisyUIService.generateCSSImports(config);
	writeFileSync(join(projectPath, 'src', 'app.css'), cssImports);

	// Generate svelte.config.js
	const svelteConfig = `import adapter from '@sveltejs/adapter-auto';

/** @type {import('@sveltejs/kit').Config} */
const config = {
	kit: {
		adapter: adapter()
	}
};

export default config;
`;
	writeFileSync(join(projectPath, 'svelte.config.js'), svelteConfig);

	// Generate vite.config.ts
	const viteConfig = `import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

export default defineConfig({
	plugins: [sveltekit()],
	server: {
		port: ${config.port}
	}
});
`;
	writeFileSync(join(projectPath, 'vite.config.ts'), viteConfig);

	// Generate tsconfig.json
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
		"strict": true
	}
}
`;
	writeFileSync(join(projectPath, 'tsconfig.json'), tsConfig);

	// Generate basic app.html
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

	// Generate basic layout
	const layoutSvelte = `<script>
	import '../app.css';
</script>

<svelte:head>
	<title>${config.projectName}</title>
	<meta name="description" content="A WebKit project" />
</svelte:head>

<slot />
`;
	writeFileSync(join(projectPath, 'src', 'routes', '+layout.svelte'), layoutSvelte);

	// Generate basic page
	const pageSvelte = `<div class="min-h-screen bg-base-200">
	<div class="container mx-auto px-4 py-8">
		<div class="text-center">
			<h1 class="text-4xl font-bold mb-4 text-primary">Welcome to ${config.projectName}</h1>
			<p class="text-lg mb-8">Your WebKit project is ready to go!</p>
			<div class="card bg-base-100 shadow-xl max-w-md mx-auto">
				<div class="card-body">
					<h2 class="card-title">Getting Started</h2>
					<p>Your WebKit project has been bootstrapped successfully.</p>
					<div class="card-actions justify-end">
						<button class="btn btn-primary">Get Started</button>
					</div>
				</div>
			</div>
		</div>
	</div>
</div>
`;
	writeFileSync(join(projectPath, 'src', 'routes', '+page.svelte'), pageSvelte);
}

/**
 * Install dependencies
 */
async function installDependencies(projectPath: string, packageManager: string, loggingService: LoggingService): Promise<void> {
	console.log(chalk.blue('📦 Installing dependencies...'));

	try {
		execSync(`${packageManager} install`, {
			cwd: projectPath,
			stdio: 'inherit'
		});
		console.log(chalk.green('✅ Dependencies installed'));
	} catch (error) {
		console.log(chalk.yellow('⚠️ Dependency installation failed'));
		console.log(chalk.yellow('You can install dependencies manually: npm install'));
	}
}

/**
 * Initialize git repository
 */
async function initializeGit(projectPath: string, loggingService: LoggingService): Promise<void> {
	console.log(chalk.blue('🔄 Initializing git repository...'));

	try {
		execSync('git init', { cwd: projectPath, stdio: 'ignore' });
		execSync('git add .', { cwd: projectPath, stdio: 'ignore' });
		execSync('git commit -m "Initial commit: WebKit bootstrap"', { cwd: projectPath, stdio: 'ignore' });
		console.log(chalk.green('✅ Git repository initialized'));
	} catch (error) {
		console.log(chalk.yellow('⚠️ Git initialization failed'));
		console.log(chalk.yellow('You can initialize git manually: git init'));
	}
}

/**
 * Show next steps to the user
 */
function showNextSteps(projectName: string, projectPath: string, config: BootstrapConfig): void {
	console.log(chalk.blue('\n📋 Next steps:'));
	console.log(chalk.gray(`  cd ${projectName}`));

	if (config.skipInstall) {
		console.log(chalk.gray(`  ${config.packageManager} install`));
	}

	console.log(chalk.gray(`  ${config.packageManager} run dev`));
	console.log(chalk.gray(`  ${config.packageManager} run build`));

	if (config.webkitSetup.enabled) {
		console.log(chalk.blue('\n🔧 WebKit CLI commands:'));
		console.log(chalk.gray('  webkit config show     - Show configuration'));
		console.log(chalk.gray('  webkit theme apply     - Apply theme'));
		console.log(chalk.gray('  webkit config validate  - Validate configuration'));
		console.log(chalk.gray('  webkit bootstrap        - Bootstrap new project'));
	}

	console.log(chalk.blue('\n📦 Available modules:'));
	console.log(chalk.gray('• webkit module install blog    - Complete blog system'));
	console.log(chalk.gray('• webkit module install contact  - Contact form with validation'));
	console.log(chalk.gray('• webkit module install projects - Project portfolio'));
	console.log(chalk.gray('• webkit module install gallery  - Image gallery'));
	console.log(chalk.gray('• webkit module install faq      - FAQ system'));
}

// Type definitions
interface BootstrapConfig {
	projectName: string;
	template: string;
	theme: string;
	components: string[];
	port: number;
	packageManager: string;
	skipInstall: boolean;
	skipGit: boolean;
	force: boolean;
	nonInteractive: boolean;
	webkitSetup: {
		enabled: boolean;
		includeCli: boolean;
		addToDevDependencies: boolean;
		setupScripts: boolean;
	};
}