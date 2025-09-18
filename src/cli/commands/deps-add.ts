import chalk from 'chalk';
import { DependencyService } from '../../services/dependency-service.js';

/**
 * Add dependencies
 * @param dependencyName Dependency name
 * @param options Command options
 */
export async function depsAdd(dependencyName: string, options: any = {}) {
	try {
		const dependencyService = new DependencyService();
		await dependencyService.addDependency(dependencyName, {
			dev: options.dev,
			exact: options.exact,
			force: options.force,
			version: options.version
		});
	} catch (error) {
		console.error(chalk.red(`❌ Failed to add dependency: ${error instanceof Error ? error.message : 'Unknown error'}`));
		process.exit(1);
	}
}