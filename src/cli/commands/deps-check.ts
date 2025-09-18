import chalk from 'chalk';
import { DependencyService } from '../../services/dependency-service.js';

/**
 * Check dependencies
 * @param options Command options
 */
export async function depsCheck(options: any = {}) {
	try {
		const dependencyService = new DependencyService();
		const vulnerabilities = await dependencyService.checkSecurity({
			audit: options.security,
			fix: options.fix
		});

		if (vulnerabilities.length > 0) {
			console.log(chalk.yellow(`\n⚠️  Found ${vulnerabilities.length} vulnerabilities:`));
			vulnerabilities.forEach(vuln => {
				console.log(chalk.yellow(`  • ${vuln.packageName}: ${vuln.title} (${vuln.severity})`));
			});
		}
	} catch (error) {
		console.error(chalk.red(`❌ Failed to check dependencies: ${error instanceof Error ? error.message : 'Unknown error'}`));
		process.exit(1);
	}
}