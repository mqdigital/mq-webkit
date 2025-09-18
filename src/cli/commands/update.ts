import chalk from 'chalk';
import { Command } from 'commander';
import { ComponentService } from '../../services/component-service.js';

/**
 * Update components in the project
 * @param componentName Name of component to update
 * @param options Command options
 */
export async function update(componentName?: string, options: any = {}) {
	const componentService = new ComponentService();

	// If no arguments provided, show interactive menu
	if (!componentName) {
		const program = new Command('update')
			.description('Update components in the project')
			.summary('Update components in the project')
			.allowUnknownOption(false);

		program
			.command('component')
			.description('Update a specific component')
			.argument('[component-name]', 'Name of the component to update (or "all" for all components)')
			.option('-t, --to-version <version>', 'Target version to update to')
			.option('--dry-run', 'Show what would be updated without making changes')
			.option('--preserve-customizations', 'Preserve component customizations')
			.action(async (targetComponent, cmdOptions) => {
				try {
					const installedComponents = await componentService.listInstalledComponents();

					if (!targetComponent) {
						// Show component selection menu
						if (installedComponents.length === 0) {
							console.log(chalk.yellow('⚠️  No components are installed in this project'));
							console.log(chalk.blue('Use "webkit add component <name>" to add components first'));
							return;
						}

						const { selectedComponent } = await (await import('inquirer')).prompt([
							{
								type: 'list',
								name: 'selectedComponent',
								message: 'Which component would you like to update?',
								choices: [
									{ name: 'Update all components', value: 'all' },
									...installedComponents.map(name => ({ name: name, value: name }))
								]
							}
						]);
						targetComponent = selectedComponent;
					}

					if (targetComponent === 'all') {
						console.log(chalk.blue('🔄 Updating all components...'));
						let successCount = 0;
						let failureCount = 0;

						for (const compName of installedComponents) {
							try {
								const upgrade = await componentService.updateComponent(compName, {
									toVersion: cmdOptions.toVersion,
									preserveCustomizations: cmdOptions.preserveCustomizations,
									dryRun: cmdOptions.dryRun
								});

								if (upgrade.status === 'completed') {
									successCount++;
								} else {
									failureCount++;
									console.error(chalk.red(`❌ Failed to update ${compName}: ${upgrade.error}`));
								}
							} catch (error) {
								failureCount++;
								console.error(chalk.red(`❌ Failed to update ${compName}: ${error instanceof Error ? error.message : 'Unknown error'}`));
							}
						}

						if (cmdOptions.dryRun) {
							console.log(chalk.yellow('\n🔍 Dry run complete - no changes were made'));
						} else {
							console.log(chalk.green(`\n✅ Update complete: ${successCount} updated, ${failureCount} failed`));
						}
					} else {
						// Update specific component
						if (!installedComponents.includes(targetComponent)) {
							console.error(chalk.red(`❌ Component '${targetComponent}' is not installed in this project`));
							console.log(chalk.blue('Installed components:'));
							installedComponents.forEach(name => {
								console.log(chalk.gray(`  • ${name}`));
							});
							process.exit(1);
						}

						await componentService.updateComponent(targetComponent, {
							toVersion: cmdOptions.toVersion,
							preserveCustomizations: cmdOptions.preserveCustomizations,
							dryRun: cmdOptions.dryRun
						});
					}

				} catch (error) {
					console.error(chalk.red(`❌ Failed to update component: ${error instanceof Error ? error.message : 'Unknown error'}`));
					process.exit(1);
				}
			});

		program
			.command('list')
			.description('List components that can be updated')
			.action(async () => {
				try {
					const availableComponents = componentService.getAvailableComponents();
					const installedComponents = await componentService.listInstalledComponents();

					console.log(chalk.blue('🔄 Component Update Status:'));
					console.log('');

					if (installedComponents.length === 0) {
						console.log(chalk.yellow('⚠️  No components are installed in this project'));
						console.log(chalk.blue('Use "webkit add component <name>" to add components first'));
						return;
					}

					installedComponents.forEach(compName => {
						const component = availableComponents.find(c => c.name.toLowerCase() === compName);
						if (component) {
							console.log(chalk.cyan(`  📦 ${compName}`));
							console.log(chalk.gray(`     Current: 1.0.0`));
							console.log(chalk.gray(`     Latest: ${component.version}`));
							console.log(chalk.gray(`     Status: ${component.version === '1.0.0' ? 'Up to date' : 'Update available'}`));
						} else {
							console.log(chalk.yellow(`  ⚠️  ${compName} - Unknown component`));
						}
						console.log('');
					});

					console.log(chalk.blue('Usage:'));
					console.log(chalk.gray('  webkit update component <name>'));
					console.log(chalk.gray('  webkit update component all'));
					console.log(chalk.gray('  webkit update component <name> --preserve-customizations'));

				} catch (error) {
					console.error(chalk.red(`❌ Failed to list components: ${error instanceof Error ? error.message : 'Unknown error'}`));
					process.exit(1);
				}
			});

		await program.parseAsync();
		return;
	}

	// Handle direct component update (legacy interface)
	try {
		const installedComponents = await componentService.listInstalledComponents();

		if (componentName === 'all') {
			console.log(chalk.blue('🔄 Updating all components...'));
			let successCount = 0;
			let failureCount = 0;

			for (const compName of installedComponents) {
				try {
					const upgrade = await componentService.updateComponent(compName, {
						toVersion: options.toVersion,
						preserveCustomizations: options.preserveCustomizations,
						dryRun: options.dryRun
					});

					if (upgrade.status === 'completed') {
						successCount++;
					} else {
						failureCount++;
						console.error(chalk.red(`❌ Failed to update ${compName}: ${upgrade.error}`));
					}
				} catch (error) {
					failureCount++;
					console.error(chalk.red(`❌ Failed to update ${compName}: ${error instanceof Error ? error.message : 'Unknown error'}`));
				}
			}

			if (options.dryRun) {
				console.log(chalk.yellow('\n🔍 Dry run complete - no changes were made'));
			} else {
				console.log(chalk.green(`\n✅ Update complete: ${successCount} updated, ${failureCount} failed`));
			}
		} else {
			// Update specific component
			if (!installedComponents.includes(componentName)) {
				console.error(chalk.red(`❌ Component '${componentName}' is not installed in this project`));
				console.log(chalk.blue('Installed components:'));
				installedComponents.forEach(name => {
					console.log(chalk.gray(`  • ${name}`));
				});
				process.exit(1);
			}

			await componentService.updateComponent(componentName, {
				toVersion: options.toVersion,
				preserveCustomizations: options.preserveCustomizations,
				dryRun: options.dryRun
			});
		}

	} catch (error) {
		console.error(chalk.red(`❌ Failed to update component: ${error instanceof Error ? error.message : 'Unknown error'}`));
		process.exit(1);
	}
}