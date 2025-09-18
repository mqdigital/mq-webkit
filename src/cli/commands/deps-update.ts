import chalk from 'chalk';
import { DependencyService } from '../../services/dependency-service.js';

/**
 * Update dependencies
 * @param dependencyName Dependency name
 * @param options Command options
 */
export async function depsUpdate(dependencyName?: string, options: any = {}) {
	try {
		const dependencyService = new DependencyService();
		const packages = dependencyName ? [dependencyName] : undefined;
		await dependencyService.updateDependencies(packages, {
			latest: options.latest,
			scope: options.production ? 'production' : options.development ? 'development' : undefined,
			force: options.force,
			dryRun: options.dryRun
		});
	} catch (error) {
		console.error(chalk.red(`❌ Failed to update dependencies: ${error instanceof Error ? error.message : 'Unknown error'}`));
		process.exit(1);
	}
}