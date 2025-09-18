import chalk from 'chalk';
import { Command } from 'commander';
import inquirer from 'inquirer';
import { ComponentService } from '../../services/component-service.js';

/**
 * Remove components from the project
 * @param componentName Name of component to remove
 * @param options Command options
 */
export async function remove(componentName?: string, options: any = {}) {
	const componentService = new ComponentService();

	// If no arguments provided, show interactive menu
	if (!componentName) {
		const program = new Command('remove')
			.description('Remove components from the project')
			.summary('Remove components from the project')
			.allowUnknownOption(false);

		program
			.command('component')
			.description('Remove a component from the project')
			.argument('[component-name]', 'Name of the component to remove')
			.option('-f, --force', 'Remove without confirmation')
			.option('--clean-deps', 'Remove unused dependencies')
			.action(async (targetComponent, cmdOptions) => {
				try {
					const installedComponents = await componentService.listInstalledComponents();

					if (!targetComponent) {
						// Show component selection menu
						if (installedComponents.length === 0) {
							console.log(chalk.yellow('⚠️  No components are installed in this project'));
							return;
						}

						const { selectedComponent } = await inquirer.prompt([
							{
								type: 'list',
								name: 'selectedComponent',
								message: 'Which component would you like to remove?',
								choices: installedComponents.map(name => ({ name: name, value: name }))
							}
						]);
						targetComponent = selectedComponent;
					}

					if (!installedComponents.includes(targetComponent)) {
						console.error(chalk.red(`❌ Component '${targetComponent}' is not installed in this project`));
						console.log(chalk.blue('Installed components:'));
						installedComponents.forEach(name => {
							console.log(chalk.gray(`  • ${name}`));
						});
						process.exit(1);
					}

					// Confirm removal if not forced
					if (!cmdOptions.force) {
						const { confirm } = await inquirer.prompt([
							{
								type: 'confirm',
								name: 'confirm',
								message: `Are you sure you want to remove the '${targetComponent}' component?`,
								default: false
							}
						]);

						if (!confirm) {
							console.log(chalk.yellow('Component removal cancelled.'));
							return;
						}
					}

					const success = await componentService.removeComponent(targetComponent, {
						force: cmdOptions.force,
						cleanDeps: cmdOptions.cleanDeps
					});

					if (success) {
						console.log(chalk.green(`✅ Component '${targetComponent}' removed successfully!`));

						// Show cleanup instructions
						console.log(chalk.blue('\n🧹 Manual cleanup may be needed:'));
						console.log(chalk.gray(`  • Remove imports of ${targetComponent} from your Svelte files`));
						console.log(chalk.gray(`  • Remove any references to ${targetComponent} in your code`));

						if (cmdOptions.cleanDeps) {
							console.log(chalk.gray('  • Check for unused dependencies with "bun outdated"'));
						}
					}

				} catch (error) {
					console.error(chalk.red(`❌ Failed to remove component: ${error instanceof Error ? error.message : 'Unknown error'}`));
					process.exit(1);
				}
			});

		program
			.command('list')
			.description('List installed components that can be removed')
			.action(async () => {
				try {
					const installedComponents = await componentService.listInstalledComponents();

					console.log(chalk.blue('🗑️  Installed Components:'));
					console.log('');

					if (installedComponents.length === 0) {
						console.log(chalk.yellow('⚠️  No components are installed in this project'));
						return;
					}

					installedComponents.forEach(compName => {
						console.log(chalk.cyan(`  📦 ${compName}`));
						console.log(chalk.gray(`     Location: src/components/${compName}/`));
					});

					console.log('');
					console.log(chalk.blue('Usage:'));
					console.log(chalk.gray('  webkit remove component <name>'));
					console.log(chalk.gray('  webkit remove component <name> --force'));

				} catch (error) {
					console.error(chalk.red(`❌ Failed to list components: ${error instanceof Error ? error.message : 'Unknown error'}`));
					process.exit(1);
				}
			});

		await program.parseAsync();
		return;
	}

	// Handle direct component removal (legacy interface)
	try {
		const installedComponents = await componentService.listInstalledComponents();

		if (!installedComponents.includes(componentName)) {
			console.error(chalk.red(`❌ Component '${componentName}' is not installed in this project`));
			console.log(chalk.blue('Installed components:'));
			installedComponents.forEach(name => {
				console.log(chalk.gray(`  • ${name}`));
			});
			process.exit(1);
		}

		// Confirm removal if not forced
		if (!options.force) {
			const { confirm } = await inquirer.prompt([
				{
					type: 'confirm',
					name: 'confirm',
					message: `Are you sure you want to remove the '${componentName}' component?`,
					default: false
				}
			]);

			if (!confirm) {
				console.log(chalk.yellow('Component removal cancelled.'));
				return;
			}
		}

		const success = await componentService.removeComponent(componentName, {
			force: options.force,
			cleanDeps: options.cleanDeps
		});

		if (success) {
			console.log(chalk.green(`✅ Component '${componentName}' removed successfully!`));

			// Show cleanup instructions
			console.log(chalk.blue('\n🧹 Manual cleanup may be needed:'));
			console.log(chalk.gray(`  • Remove imports of ${componentName} from your Svelte files`));
			console.log(chalk.gray(`  • Remove any references to ${componentName} in your code`));

			if (options.cleanDeps) {
				console.log(chalk.gray('  • Check for unused dependencies with "bun outdated"'));
			}
		}

	} catch (error) {
		console.error(chalk.red(`❌ Failed to remove component: ${error instanceof Error ? error.message : 'Unknown error'}`));
		process.exit(1);
	}
}