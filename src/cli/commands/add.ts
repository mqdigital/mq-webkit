import chalk from 'chalk';
import { Command } from 'commander';
import inquirer from 'inquirer';
import { ComponentService } from '../../services/component-service.js';

/**
 * Add components to the project
 * @param componentType Type of component to add
 * @param componentName Name of the component
 * @param options Command options
 */
export async function add(componentType?: string, componentName?: string, options: any = {}) {
	const componentService = new ComponentService();

	// If no arguments provided, show interactive menu
	if (!componentType && !componentName) {
		try {
			const availableComponents = componentService.getAvailableComponents();
			const installedComponents = await componentService.listInstalledComponents();

			console.log(chalk.blue('🧩 Available components:'));
			console.log('');

			availableComponents.forEach(component => {
				const isInstalled = installedComponents.includes(component.name.toLowerCase());
				console.log(chalk.cyan(`  ${isInstalled ? '✅' : '○'} ${component.name.toLowerCase()}`));
				console.log(chalk.gray(`     ${component.description}`));
				console.log(chalk.gray(`     Category: ${component.category}`));
				console.log(chalk.gray(`     Type: ${component.type}`));
				if (component.config.variants.length > 0) {
					console.log(chalk.gray(`     Variants: ${component.config.variants.join(', ')}`));
				}
				console.log('');
			});

			if (installedComponents.length > 0) {
				console.log(chalk.blue('📦 Installed components:'));
				installedComponents.forEach(name => {
					console.log(chalk.green(`  • ${name}`));
				});
				console.log('');
			}

			// Show component selection menu
			const { selectedComponent } = await inquirer.prompt([
				{
					type: 'list',
					name: 'selectedComponent',
					message: 'Which component would you like to add?',
					choices: availableComponents.map(c => ({
						name: `${c.name} - ${c.description}`,
						value: c.name.toLowerCase()
					}))
				}
			]);

			const componentToAdd = selectedComponent;
			const selectedComponentData = availableComponents.find(c =>
				c.name.toLowerCase() === componentToAdd.toLowerCase()
			);

			if (!selectedComponentData) {
				console.error(chalk.red(`❌ Component '${componentToAdd}' not found`));
				process.exit(1);
			}

			// Select variant if component has variants
			let variant = undefined;
			if (selectedComponentData.config.variants.length > 0) {
				const { selectedVariant } = await inquirer.prompt([
					{
						type: 'list',
						name: 'selectedVariant',
						message: 'Which variant would you like to use?',
						choices: [
							{ name: 'Default', value: undefined },
							...selectedComponentData.config.variants.map(v => ({ name: v, value: v }))
						]
					}
				]);
				variant = selectedVariant;
			}

			await componentService.addComponent(componentToAdd, {
				variant,
				force: options.force,
				skipDependencies: options.skipDeps
			});

			console.log(chalk.blue('\n🔧 Usage:'));
			console.log(chalk.gray(`  import { ${selectedComponentData.name} } from '$lib/components/${componentToAdd}';`));

		} catch (error) {
			console.error(chalk.red(`❌ Failed to add component: ${error instanceof Error ? error.message : 'Unknown error'}`));
			process.exit(1);
		}
		return;
	}

	// Handle direct component addition (legacy interface)
	try {
		// Assume componentType is actually the component name
		const componentToAdd = componentType;
		const availableComponents = componentService.getAvailableComponents();

		const selectedComponent = availableComponents.find(c =>
			c.name.toLowerCase() === componentToAdd.toLowerCase()
		);

		if (!selectedComponent) {
			console.error(chalk.red(`❌ Component '${componentToAdd}' not found`));
			console.log(chalk.blue('Available components:'));
			availableComponents.forEach(c => {
				console.log(chalk.gray(`  • ${c.name.toLowerCase()} - ${c.description}`));
			});
			process.exit(1);
		}

		await componentService.addComponent(componentToAdd, {
			force: options.force,
			skipDependencies: options.skipDeps
		});

		console.log(chalk.blue('\n🔧 Usage:'));
		console.log(chalk.gray(`  import { ${selectedComponent.name} } from '$lib/components/${componentToAdd}';`));

	} catch (error) {
		console.error(chalk.red(`❌ Failed to add component: ${error instanceof Error ? error.message : 'Unknown error'}`));
		process.exit(1);
	}
}