import chalk from 'chalk';
import { existsSync, mkdirSync, readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { IntegrationService } from '../../services/integration.service.ts';
import { ComponentService } from '../../services/component-service.ts';
import { ErrorHandler, ERROR_CODES } from '../../utils/error-handler.ts';
import { LoggingService, LogCategory } from '../../services/logging.service.ts';

/**
 * Page management commands
 * @param action Action to perform (create, list, info)
 * @param pageName Name of the page
 * @param options Command options
 */
export async function page(action?: string, pageName?: string, options: any = {}) {
	const loggingService = new LoggingService({
		enableStructured: true,
		enablePerformanceTracking: true,
		environment: process.env.NODE_ENV || 'development'
	});

	const startTime = Date.now();

	loggingService.logCommand('page', true, undefined, {
		category: LogCategory.COMMAND,
		metadata: {
			action,
			pageName,
			options
		}
	});

	try {
		switch (action) {
			case 'create':
				if (!pageName) {
					loggingService.error('Page name is required for create action', {
						category: LogCategory.COMMAND,
						metadata: {
							action: 'create',
							error: 'missing_page_name'
						}
					});
					ErrorHandler.showValidationError('page name', pageName, 'Page name is required. Example: home, about, contact');
					return;
				}

				await createPage(pageName, options, loggingService);
				break;

			case 'list':
				await listPages(loggingService);
				break;

			case 'info':
				if (!pageName) {
					loggingService.error('Page name is required for info action', {
						category: LogCategory.COMMAND,
						metadata: {
							action: 'info',
							error: 'missing_page_name'
						}
					});
					ErrorHandler.showValidationError('page name', pageName, 'Page name is required. Example: home, about, contact');
					return;
				}

				await showPageInfo(pageName, loggingService);
				break;

			default:
				console.error(chalk.red(`❌ Unknown page action: ${action}`));
				console.log(chalk.blue('Available actions: create, list, info'));
				process.exit(1);
		}

		loggingService.logCommand('page', true, Date.now() - startTime, {
			category: LogCategory.COMMAND,
			metadata: {
				action,
				pageName,
				success: true
			}
		});
	} catch (error) {
		const executionTime = Date.now() - startTime;
		loggingService.error(`Page ${action} operation failed`, {
			category: LogCategory.COMMAND,
			metadata: {
				action,
				pageName,
				executionTime,
				error: error instanceof Error ? error.message : 'Unknown error',
				stackTrace: error instanceof Error ? error.stack : undefined,
				options
			}
		});

		const formattedError = ErrorHandler.formatError(error as Error, {
			context: `Page ${action} operation`,
			code: action ? 'CLI_002' : 'CLI_001'
		});
		ErrorHandler.showError(formattedError);
		process.exit(1);
	}
}

/**
 * Create a new page with specified components
 */
async function createPage(pageName: string, options: any, loggingService: LoggingService) {
	console.log(chalk.blue('📄 Creating page...'));
	console.log(chalk.cyan(`📁 Page: ${pageName}`));

	// Parse components from options
	const components = options.components ? options.components.split(',').map((c: string) => c.trim()) : [];

	console.log(chalk.cyan(`🧩 Components: ${components.length > 0 ? components.join(', ') : 'None'}`));
	console.log(chalk.cyan(`📋 Title: ${options.title || pageName}`));

	loggingService.info(`Creating page: ${pageName}`, {
		category: LogCategory.USER_ACTION,
		metadata: {
			pageName,
			components,
			title: options.title,
			description: options.description,
			options
		}
	});

	// Initialize ComponentService to ensure components exist
	const componentService = new ComponentService(process.cwd(), loggingService);

	// Ensure all requested components exist in the project
	if (components.length > 0) {
		console.log(chalk.blue('🔍 Checking components...'));

		for (const component of components) {
			const componentPath = join(process.cwd(), 'src', 'lib', 'components', `${component}.svelte`);

			if (!existsSync(componentPath)) {
				console.log(chalk.yellow(`⚠️  Component '${component}' not found, adding it...`));

				try {
					await componentService.addComponent(component);
					console.log(chalk.green(`✅ Component '${component}' added successfully`));
				} catch (error) {
					loggingService.error(`Failed to add component '${component}'`, {
						category: LogCategory.COMPONENT_MANAGEMENT,
						metadata: {
							component,
							error: error instanceof Error ? error.message : 'Unknown error'
						}
					});

					const formattedError = ErrorHandler.formatError(error as Error, {
						context: `Adding component '${component}' for page '${pageName}'`,
						code: 'CLI_003'
					});
					ErrorHandler.showError(formattedError);
					return;
				}
			} else {
				console.log(chalk.green(`✅ Component '${component}' already exists`));
			}
		}
	}

	// Check if page already exists
	const pagePath = join(process.cwd(), 'src', 'routes', pageName === 'home' ? '+page.svelte' : `${pageName}/+page.svelte`);

	if (existsSync(pagePath) && !options.force) {
		loggingService.warn(`Page already exists: ${pagePath}`, {
			category: LogCategory.FILE_SYSTEM,
			metadata: {
				pagePath,
				pageName,
				exists: true
			}
		});

		console.log(chalk.yellow(`⚠️  Page already exists: ${pageName}`));
		console.log(chalk.gray('   Use --force to overwrite'));
		return;
	}

	// Create page content
	const pageContent = generatePageContent(pageName, components, options);

	// Ensure directory exists
	const pageDir = join(process.cwd(), 'src', 'routes', pageName === 'home' ? '' : pageName);
	if (!existsSync(pageDir)) {
		mkdirSync(pageDir, { recursive: true });
	}

	// Write page file
	writeFileSync(pagePath, pageContent);

	console.log(chalk.green(`✅ Page created successfully!`));
	console.log(chalk.cyan(`📍 Location: ${pagePath}`));

	loggingService.info(`Page created successfully: ${pageName}`, {
		category: LogCategory.FILE_SYSTEM,
		metadata: {
			pageName,
			pagePath,
			componentCount: components.length,
			components
		}
	});
}

/**
 * List all pages in the project
 */
async function listPages(loggingService: LoggingService) {
	console.log(chalk.blue('📄 Pages in project:'));

	const routesDir = join(process.cwd(), 'src', 'routes');

	if (!existsSync(routesDir)) {
		console.log(chalk.yellow('  No routes directory found'));
		return;
	}

	const pages = findPages(routesDir);

	if (pages.length === 0) {
		console.log(chalk.yellow('  No pages found'));
		return;
	}

	pages.forEach(page => {
		const isHomePage = page.path === '/src/routes/+page.svelte';
		const pageDisplayName = isHomePage ? 'home' : page.name;
		const status = page.hasComponents ? chalk.green('✓') : chalk.gray('○');

		console.log(`${status} ${chalk.cyan(pageDisplayName)} (${page.componentCount} components)`);
		console.log(chalk.gray(`     Path: ${page.path}`));
		console.log('');
	});

	console.log(chalk.blue('Legend:'));
	console.log(chalk.green('  ✓ Has components'));
	console.log(chalk.gray('  ○ No components'));

	loggingService.debug(`Listed ${pages.length} pages`, {
		category: LogCategory.COMMAND,
		metadata: {
			pageCount: pages.length,
			pages: pages.map(p => p.name)
		}
	});
}

/**
 * Show information about a specific page
 */
async function showPageInfo(pageName: string, loggingService: LoggingService) {
	const pagePath = join(process.cwd(), 'src', 'routes', pageName === 'home' ? '+page.svelte' : `${pageName}/+page.svelte`);

	if (!existsSync(pagePath)) {
		const formattedError = ErrorHandler.formatError(
			`Page '${pageName}' not found`,
			{
				code: ERROR_CODES.SVC_PAGE_NOT_FOUND,
				context: `Page path: ${pagePath}`,
				customMessage: `Page '${pageName}' not found at ${pagePath}`
			}
		);
		ErrorHandler.showError(formattedError);
		return;
	}

	const content = readFileSync(pagePath, 'utf8');
	const components = extractComponentsFromPage(content);

	console.log(chalk.blue(`📄 Page: ${pageName}`));
	console.log('');
	console.log(chalk.cyan(`Path: ${pagePath}`));
	console.log(chalk.cyan(`Components: ${components.length > 0 ? components.join(', ') : 'None'}`));
	console.log(chalk.cyan(`Last modified: ${new Date(existsSync(pagePath) ? statSync(pagePath).mtime : Date.now()).toLocaleString()}`));

	if (components.length > 0) {
		console.log('');
		console.log(chalk.cyan('Components used:'));
		components.forEach(comp => {
			console.log(chalk.gray(`  • ${comp}`));
		});
	}

	loggingService.debug(`Retrieved page info: ${pageName}`, {
		category: LogCategory.COMMAND,
		metadata: {
			pageName,
			pagePath,
			componentCount: components.length,
			components
		}
	});
}

/**
 * Generate page content with components
 */
function generatePageContent(pageName: string, components: string[], options: any): string {
	const imports = components.map(comp => {
		// Convert component name to proper PascalCase
		const componentName = comp.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join('');
		return `import ${componentName} from '$lib/components/${comp}.svelte';`;
	}).join('\n');

	const componentUsage = components.map(comp => {
		const componentName = comp.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join('');
		return `	<${componentName} />`;
	}).join('\n');

	const title = options.title || pageName.charAt(0).toUpperCase() + pageName.slice(1);
	const description = options.description || `${title} page created with enhanced WebKit CLI`;

	return `<script lang="ts">
${imports}
</script>

<svelte:head>
	<title>${title}</title>
	<meta name="description" content="${description}" />
</svelte:head>

<div class="min-h-screen flex flex-col">
${componentUsage.length > 0 ? componentUsage : '\t<!-- Add your content here -->'}
</div>`;
}

/**
 * Find all pages in the routes directory
 */
function findPages(routesDir: string): any[] {
	const pages: any[] = [];

	const findFiles = (dir: string, basePath = '') => {
		const files = readdirSync(dir);

		files.forEach(file => {
			const fullPath = join(dir, file);
			const stat = statSync(fullPath);

			if (stat.isDirectory()) {
				findFiles(fullPath, join(basePath, file));
			} else if (file === '+page.svelte') {
				const pageName = basePath === '' ? 'home' : basePath;
				const content = readFileSync(fullPath, 'utf8');
				const components = extractComponentsFromPage(content);

				pages.push({
					name: pageName,
					path: fullPath,
					componentCount: components.length,
					hasComponents: components.length > 0
				});
			}
		});
	};

	findFiles(routesDir);
	return pages;
}

/**
 * Extract component imports from page content
 */
function extractComponentsFromPage(content: string): string[] {
	const componentRegex = /import\s+(\w+)\s+from\s+['"]\$lib\/components\/([^\.]+)\.svelte['"];?/g;
	const components: string[] = [];
	let match;

	while ((match = componentRegex.exec(content)) !== null) {
		components.push(match[2]);
	}

	return components;
}