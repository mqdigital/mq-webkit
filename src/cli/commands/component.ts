import chalk from 'chalk';
import { Command } from 'commander';
import { ComponentService } from '../../services/component-service.js';
import { ErrorHandler, ERROR_CODES } from '../../utils/error-handler.js';
import { enhancedErrorHandler, type ErrorContext } from '../../utils/enhanced-error-handler.js';
import { ProgressFeedback } from '../../utils/progress-feedback.js';
import { RetryHelper } from '../../utils/retry-helper.js';
import { LoggingService, LogCategory } from '../../services/logging.service.js';

/**
 * Manage project components
 * @param action Action to perform
 * @param componentName Component name
 * @param options Command options
 */
export async function component(action?: string, componentName?: string, options: any = {}) {
	const componentService = new ComponentService();
	const loggingService = new LoggingService({
		enableStructured: true,
		enablePerformanceTracking: true,
		environment: process.env.NODE_ENV || 'development'
	});

	const startTime = Date.now();

	loggingService.logCommand('component', true, undefined, {
		category: LogCategory.COMMAND,
		metadata: {
			action,
			componentName,
			options
		}
	});

	// If no action provided, show interactive menu
	if (!action) {
		const program = new Command('component')
			.description('Manage project components')
			.summary('Manage project components')
			.allowUnknownOption(false);

		program
			.command('list')
			.description('List available and installed components')
			.option('--available', 'Show only available components')
			.option('--installed', 'Show only installed components')
			.action(async (cmdOptions) => {
				try {
					if (cmdOptions.available) {
						const availableComponents = componentService.getAvailableComponents();
						console.log(chalk.blue('📋 Available components:'));
						console.log('');

						availableComponents.forEach(comp => {
							console.log(chalk.cyan(`  🧩 ${comp.name}`));
							console.log(chalk.gray(`     ID: ${comp.id}`));
							console.log(chalk.gray(`     Version: ${comp.version}`));
							console.log(chalk.gray(`     Category: ${comp.category}`));
							console.log(chalk.gray(`     Description: ${comp.description}`));
							console.log('');
						});
					} else if (cmdOptions.installed) {
						const installedComponents = await componentService.listInstalledComponents();
						console.log(chalk.blue('📋 Installed components:'));
						console.log('');

						if (installedComponents.length === 0) {
							console.log(chalk.yellow('  No components installed'));
						} else {
							installedComponents.forEach(comp => {
								console.log(chalk.cyan(`  🧩 ${comp}`));
							});
						}
					} else {
						// Show both available and installed
						const availableComponents = componentService.getAvailableComponents();
						const installedComponents = await componentService.listInstalledComponents();

						console.log(chalk.blue('📋 Available components:'));
						console.log('');

						availableComponents.forEach(comp => {
							const isInstalled = installedComponents.includes(comp.name.toLowerCase());
							const status = isInstalled ? chalk.green('✓') : chalk.gray('○');
							console.log(`${status} ${chalk.cyan(comp.name)} (${comp.category})`);
							console.log(chalk.gray(`     ${comp.description}`));
						});

						console.log('');
						console.log(chalk.blue('Legend:'));
						console.log(chalk.green('  ✓ Installed'));
						console.log(chalk.gray('  ○ Available'));
					}

					console.log('');
					console.log(chalk.blue('Usage:'));
					console.log(chalk.gray('  webkit component add <component-name>'));
					console.log(chalk.gray('  webkit component remove <component-name>'));
					console.log(chalk.gray('  webkit component update <component-name>'));
					console.log(chalk.gray('  webkit component info <component-name>'));

				} catch (error) {
					const errorContext: ErrorContext = {
						operation: 'component_list',
						component: componentName || 'unknown',
						severity: 'medium',
						userAction: 'List available components',
						recoverySteps: [
							'Check if project is initialized in current directory',
							'Run: webkit init to create a new project',
							'Check component service logs for details'
						],
						metadata: {
							action: 'list',
							projectDir: process.cwd(),
							timestamp: new Date().toISOString()
						}
					};

					const recovered = await enhancedErrorHandler.handleError(error as Error, errorContext);
					if (!recovered) {
						process.exit(1);
					}
				}
			});

		program
			.command('info')
			.description('Show detailed information about a component')
			.argument('<component-name>', 'Name of the component')
			.action(async (compName) => {
				try {
					const component = componentService.getComponent(compName);
					if (!component) {
						const availableComponents = componentService.getAvailableComponents().map(c => c.name);
						const formattedError = ErrorHandler.formatError(
							`Component '${compName}' not found`,
							{
								code: ERROR_CODES.SVC_COMPONENT_NOT_FOUND,
								context: `Available components: ${availableComponents.join(', ')}`,
								customMessage: `Component '${compName}' not found. Available components: ${availableComponents.join(', ')}`
							}
						);
						ErrorHandler.showError(formattedError);
						process.exit(1);
					}

					console.log(chalk.blue(`🧩 Component: ${component.name}`));
					console.log('');
					console.log(chalk.cyan(`ID: ${component.id}`));
					console.log(chalk.cyan(`Version: ${component.version}`));
					console.log(chalk.cyan(`Type: ${component.type}`));
					console.log(chalk.cyan(`Category: ${component.category}`));
					console.log('');
					console.log(chalk.cyan('Description:'));
					console.log(chalk.gray(`  ${component.description}`));
					console.log('');
					console.log(chalk.cyan('Dependencies:'));
					if (component.dependencies.length > 0) {
						component.dependencies.forEach(dep => {
							console.log(chalk.gray(`  • ${dep.name}@${dep.version} (${dep.scope})`));
						});
					} else {
						console.log(chalk.gray('  No dependencies'));
					}
					console.log('');
					console.log(chalk.cyan('Files:'));
					component.files.forEach(file => {
						console.log(chalk.gray(`  • ${file.path} (${file.type})`));
					});
					console.log('');
					console.log(chalk.cyan('Configuration:'));
					console.log(chalk.gray(`  Variants: ${component.config.variants.join(', ')}`));
					console.log(chalk.gray(`  Theme: ${component.config.theme}`));

				} catch (error) {
					const formattedError = ErrorHandler.formatError(error as Error, {
						context: 'Component information retrieval',
						code: ERROR_CODES.SVC_COMPONENT_NOT_FOUND
					});
					ErrorHandler.showError(formattedError);
					process.exit(1);
				}
			});

		await program.parseAsync();
		return;
	}

	// Handle direct action calls
	try {
		switch (action) {
			case 'list':
				loggingService.debug('Listing component status', {
					category: LogCategory.COMMAND,
					metadata: {
						action: 'list'
					}
				});

				const availableComponents = componentService.getAvailableComponents();
				const installedComponents = await componentService.listInstalledComponents();

				loggingService.debug('Retrieved component lists', {
					category: LogCategory.COMMAND,
					metadata: {
						availableCount: availableComponents.length,
						installedCount: installedComponents.length
					}
				});

				console.log(chalk.blue('📋 Component Status:'));
				console.log('');

				availableComponents.forEach(comp => {
					const isInstalled = installedComponents.includes(comp.name.toLowerCase());
					const status = isInstalled ? chalk.green('✓') : chalk.gray('○');
					console.log(`${status} ${chalk.cyan(comp.name)} (${comp.category})`);
					console.log(chalk.gray(`     ${comp.description}`));
				});

				console.log('');
				console.log(chalk.blue('Legend:'));
				console.log(chalk.green('  ✓ Installed'));
				console.log(chalk.gray('  ○ Available'));

				loggingService.logCommand('component', true, Date.now() - startTime, {
					category: LogCategory.COMMAND,
					metadata: {
						action: 'list',
						availableCount: availableComponents.length,
						installedCount: installedComponents.length
					}
				});
				break;

			case 'add':
				if (!componentName) {
					loggingService.error('Component name is required for add action', {
						category: LogCategory.COMMAND,
						metadata: {
							action: 'add',
							error: 'missing_component_name'
						}
					});
					ErrorHandler.showValidationError('component name', componentName, 'Component name is required. Example: navigation, hero, footer');
					return;
				}

				// Map legacy component types to actual component names
				const componentMap: Record<string, string> = {
					'navigation': 'navigation',
					'hero': 'hero',
					'card': 'card',
					'form': 'form',
					'contact-form': 'form',
					'footer': 'footer'
				};

				const actualComponentName = componentMap[componentName.toLowerCase()] || componentName.toLowerCase();

				loggingService.info(`Adding component: ${actualComponentName}`, {
					category: LogCategory.USER_ACTION,
					metadata: {
						action: 'add',
						componentName: actualComponentName,
						originalName: componentName,
						options: {
							variant: options.template,
							force: options.force,
							skipDependencies: options.noInstall
						}
					}
				});

				const addStartTime = Date.now();
				await componentService.addComponent(actualComponentName, {
					variant: options.template,
					force: options.force,
					skipDependencies: options.noInstall
				});

				loggingService.logCommand('component', true, Date.now() - addStartTime, {
					category: LogCategory.COMMAND,
					metadata: {
						action: 'add',
						componentName: actualComponentName,
						success: true
					}
				});
				break;

			case 'update':
				if (!componentName) {
					ErrorHandler.showValidationError('component name', componentName, 'Component name is required for update action. Example: navigation');
					return;
				}

				await componentService.updateComponent(componentName, {
					toVersion: options.toVersion,
					preserveCustomizations: options.preserveCustomizations,
					dryRun: options.dryRun
				});
				break;

			case 'remove':
				if (!componentName) {
					ErrorHandler.showValidationError('component name', componentName, 'Component name is required for remove action. Example: navigation');
					return;
				}

				await componentService.removeComponent(componentName, {
					force: options.force,
					cleanDeps: options.cleanDeps
				});
				break;

			case 'info':
				if (!componentName) {
					ErrorHandler.showValidationError('component name', componentName, 'Component name is required for info action. Example: navigation');
					return;
				}

				const component = componentService.getComponent(componentName);
				if (!component) {
					const availableComponents = componentService.getAvailableComponents().map(c => c.name);
					const formattedError = ErrorHandler.formatError(
						`Component '${componentName}' not found`,
						{
							code: ERROR_CODES.SVC_COMPONENT_NOT_FOUND,
							context: `Available components: ${availableComponents.join(', ')}`,
							customMessage: `Component '${componentName}' not found. Available components: ${availableComponents.join(', ')}`
						}
					);
					ErrorHandler.showError(formattedError);
					return;
				}

				console.log(chalk.blue(`🧩 Component: ${component.name}`));
				console.log('');
				console.log(chalk.cyan(`ID: ${component.id}`));
				console.log(chalk.cyan(`Version: ${component.version}`));
				console.log(chalk.cyan(`Type: ${component.type}`));
				console.log(chalk.cyan(`Category: ${component.category}`));
				console.log('');
				console.log(chalk.cyan('Description:'));
				console.log(chalk.gray(`  ${component.description}`));
				break;

			default:
				console.error(chalk.red(`❌ Unknown component action: ${action}`));
				console.log(chalk.blue('Available actions: list, add, update, remove, info'));
				process.exit(1);
		}
	} catch (error) {
		const executionTime = Date.now() - startTime;
		loggingService.error(`Component ${action} operation failed`, {
			category: LogCategory.COMMAND,
			metadata: {
				action,
				componentName,
				executionTime,
				error: error instanceof Error ? error.message : 'Unknown error',
				stackTrace: error instanceof Error ? error.stack : undefined,
				options
			}
		});

		const formattedError = ErrorHandler.formatError(error as Error, {
			context: `Component ${action} operation`,
			code: action ? 'CLI_002' : 'CLI_001'
		});
		ErrorHandler.showError(formattedError);
		process.exit(1);
	}
}