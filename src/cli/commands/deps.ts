import chalk from 'chalk';
import { DependencyService } from '../../services/dependency-service.ts';

/**
 * Main dependency management command
 */
export async function deps(action?: string, packageName?: string, options: any = {}) {
	const dependencyService = new DependencyService();

	// If no action provided, show help
	if (!action) {
		console.log(chalk.blue('📦 Dependency Management Commands:'));
		console.log('');
		console.log(chalk.cyan('  webkit deps list [options]     - List dependencies'));
		console.log(chalk.cyan('  webkit deps add <package>      - Add dependency'));
		console.log(chalk.cyan('  webkit deps remove <package>   - Remove dependency'));
		console.log(chalk.cyan('  webkit deps update [package]   - Update dependencies'));
		console.log(chalk.cyan('  webkit deps check            - Check security'));
		console.log('');
		console.log(chalk.gray('Options:'));
		console.log(chalk.gray('  -p, --production    - Show only production dependencies'));
		console.log(chalk.gray('  -d, --development  - Show only development dependencies'));
		console.log(chalk.gray('  -D, --dev          - Add as development dependency'));
		console.log(chalk.gray('  -f, --force         - Force operation'));
		console.log(chalk.gray('  --latest           - Update to latest version'));
		console.log(chalk.gray('  --dry-run          - Show what would be done'));
		return;
	}

	try {
		switch (action) {
			case 'list':
			case 'ls':
				const dependencies = dependencyService.getDependencies();

				if (options.production) {
					console.log(chalk.blue('📦 Production dependencies:'));
					dependencies.production.forEach(dep => {
						console.log(chalk.gray(`  • ${dep.name}@${dep.version}`));
					});
				} else if (options.development) {
					console.log(chalk.blue('🛠️  Development dependencies:'));
					dependencies.development.forEach(dep => {
						console.log(chalk.gray(`  • ${dep.name}@${dep.version}`));
					});
				} else {
					console.log(chalk.blue('📦 All dependencies:'));
					console.log(chalk.cyan('  Production:'));
					dependencies.production.forEach(dep => {
						console.log(chalk.gray(`  • ${dep.name}@${dep.version}`));
					});
					console.log(chalk.cyan('  Development:'));
					dependencies.development.forEach(dep => {
						console.log(chalk.gray(`  • ${dep.name}@${dep.version}`));
					});
				}
				break;

			case 'add':
				if (!packageName) {
					console.error(chalk.red('❌ Package name is required'));
					process.exit(1);
				}
				await dependencyService.addDependency(packageName, {
					dev: options.dev,
					force: options.force
				});
				console.log(chalk.green(`✅ Added ${packageName} successfully`));
				break;

			case 'remove':
				if (!packageName) {
					console.error(chalk.red('❌ Package name is required'));
					process.exit(1);
				}
				await dependencyService.removeDependency(packageName, {
					force: options.force
				});
				console.log(chalk.green(`✅ Removed ${packageName} successfully`));
				break;

			case 'update':
				await dependencyService.updateDependencies(packageName || 'all', {
					latest: options.latest,
					dryRun: options.dryRun
				});
				console.log(chalk.green('✅ Dependencies updated successfully'));
				break;

			case 'check':
				const vulnerabilities = await dependencyService.checkSecurity({
					fix: options.fix
				});

				if (vulnerabilities.length === 0) {
					console.log(chalk.green('✅ No security vulnerabilities found'));
				} else {
					console.log(chalk.red(`❌ Found ${vulnerabilities.length} security vulnerabilities:`));
					vulnerabilities.forEach(vuln => {
						console.log(chalk.red(`  • ${vuln.packageName}: ${vuln.title} (${vuln.severity})`));
					});
				}
				break;

			default:
				console.error(chalk.red(`❌ Unknown action: ${action}`));
				console.log(chalk.blue('Available actions: list, add, remove, update, check'));
				process.exit(1);
		}
	} catch (error) {
		console.error(chalk.red(`❌ Failed to ${action} dependencies: ${error instanceof Error ? error.message : 'Unknown error'}`));
		process.exit(1);
	}
}