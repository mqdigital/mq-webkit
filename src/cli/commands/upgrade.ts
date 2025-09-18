import chalk from 'chalk';
import { ComponentService } from '../../services/component-service.js';

/**
 * Upgrade components with customization preservation
 * @param componentName Name of component to upgrade
 * @param options Command options
 */
export async function upgrade(componentName?: string, options: any = {}) {
	const componentService = new ComponentService();

	try {
		console.log(chalk.blue('🔄 Upgrading components...'));

		const installedComponents = await componentService.listInstalledComponents();

		if (!componentName || componentName === 'all') {
			// Upgrade all components
			console.log(chalk.cyan('🔄 Upgrading all components...'));
			let successCount = 0;
			let failureCount = 0;

			for (const compName of installedComponents) {
				try {
					const upgrade = await componentService.updateComponent(compName, {
						toVersion: options.toVersion,
						preserveCustomizations: true,
						dryRun: options.dryRun
					});

					if (upgrade.status === 'completed') {
						successCount++;
					} else {
						failureCount++;
						console.error(chalk.red(`❌ Failed to upgrade ${compName}: ${upgrade.error}`));
					}
				} catch (error) {
					failureCount++;
					console.error(chalk.red(`❌ Failed to upgrade ${compName}: ${error instanceof Error ? error.message : 'Unknown error'}`));
				}
			}

			if (options.dryRun) {
				console.log(chalk.yellow('\n🔍 Dry run complete - no changes were made'));
			} else {
				console.log(chalk.green(`\n✅ Upgrade complete: ${successCount} upgraded, ${failureCount} failed`));
			}
		} else {
			// Upgrade specific component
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
				preserveCustomizations: true,
				dryRun: options.dryRun
			});
		}

	} catch (error) {
		console.error(chalk.red('❌ Component upgrade failed:'));
		console.error(chalk.red(error instanceof Error ? error.message : 'Unknown error'));
		process.exit(1);
	}
}