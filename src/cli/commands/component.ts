import chalk from 'chalk';
import { Command } from 'commander';
import { ComponentService } from '../../services/component-service.js';

/**
 * Manage project components
 * @param action Action to perform
 * @param componentName Component name
 * @param options Command options
 */
export async function component(action?: string, componentName?: string, options: any = {}) {
	const componentService = new ComponentService();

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
					console.error(chalk.red(`❌ Failed to list components: ${error instanceof Error ? error.message : 'Unknown error'}`));
					process.exit(1);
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
						console.error(chalk.red(`❌ Component '${compName}' not found`));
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
					console.error(chalk.red(`❌ Failed to show component info: ${error instanceof Error ? error.message : 'Unknown error'}`));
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
				const availableComponents = componentService.getAvailableComponents();
				const installedComponents = await componentService.listInstalledComponents();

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
				break;

			case 'add':
				if (!componentName) {
					console.error(chalk.red('❌ Component name is required for add action'));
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

				await componentService.addComponent(actualComponentName, {
					variant: options.template,
					force: options.force,
					skipDependencies: options.noInstall
				});
				break;

			case 'update':
				if (!componentName) {
					console.error(chalk.red('❌ Component name is required for update action'));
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
					console.error(chalk.red('❌ Component name is required for remove action'));
					return;
				}

				await componentService.removeComponent(componentName, {
					force: options.force,
					cleanDeps: options.cleanDeps
				});
				break;

			case 'info':
				if (!componentName) {
					console.error(chalk.red('❌ Component name is required for info action'));
					return;
				}

				const component = componentService.getComponent(componentName);
				if (!component) {
					console.error(chalk.red(`❌ Component '${componentName}' not found`));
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
		console.error(chalk.red(`❌ Failed to ${action} component: ${error instanceof Error ? error.message : 'Unknown error'}`));
		process.exit(1);
	}
}