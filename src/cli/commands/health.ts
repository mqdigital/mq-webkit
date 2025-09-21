import chalk from 'chalk';
import { HealthService } from '../../services/health-service.js';
import { ConfigurationService } from '../../services/config-service.js';
import { ProjectConfiguration } from '../../cli/enhanced/project-config.js';
import { ErrorHandler } from '../../utils/error-handler.js';
import { existsSync } from 'node:fs';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

/**
 * Check project health and environment validation
 * @param options Command options
 */
export async function health(options: any = {}) {
	try {
		const configService = new ConfigurationService();
		const healthService = new HealthService(configService);

		console.log(chalk.blue('🔍 Checking project health...'));
		console.log('');

		// Try to load existing project configuration
		let projectConfig: ProjectConfiguration;

		if (existsSync('webkit.config.js')) {
			console.log(chalk.cyan('📋 Loading existing project configuration...'));
			const configPath = join(process.cwd(), 'webkit.config.js');
			const configModule = await import(configPath);
			projectConfig = configModule.default || configModule;
		} else if (existsSync('package.json')) {
			console.log(chalk.cyan('📋 Creating configuration from package.json...'));
			const packageJson = JSON.parse(readFileSync('package.json', 'utf-8'));
			projectConfig = {
				projectName: packageJson.name || 'unknown-project',
				template: 'base',
				theme: 'light',
				components: [],
				modules: [],
				dependencies: packageJson.dependencies || {},
				paths: {
					source: './src',
					public: './public',
					output: './dist',
					assets: './src/assets',
					components: './src/components',
					templates: './src/templates'
				},
				build: {
					command: 'npm run build',
					outputDir: './dist',
					environment: 'development',
					sourceDir: './src',
					minify: false,
					sourceMap: true,
					optimize: false,
					cache: true
				},
				port: 3000,
				packageManager: {
					type: 'npm',
					version: 'latest'
				}
			};
		} else {
			console.log(chalk.yellow('⚠️  No project configuration found. Using default configuration.'));
			projectConfig = {
				projectName: 'unknown-project',
				template: 'base',
				theme: 'light',
				components: [],
				modules: [],
				dependencies: {},
				paths: {
					source: './src',
					public: './public',
					output: './dist',
					assets: './src/assets',
					components: './src/components',
					templates: './src/templates'
				},
				build: {
					command: 'npm run build',
					outputDir: './dist',
					environment: 'development',
					sourceDir: './src',
					minify: false,
					sourceMap: true,
					optimize: false,
					cache: true
				},
				port: 3000,
				packageManager: {
					type: 'npm',
					version: 'latest'
				}
			};
		}

		// Perform targeted health check if category specified
		let healthReport;
		if (options.cli) {
			console.log(chalk.cyan('🔍 Running CLI diagnostics...'));
			const cliHealth = await healthService.checkCLIDiagnostics(projectConfig);
			healthReport = {
				overall: cliHealth.status,
				timestamp: new Date().toISOString(),
				checks: [cliHealth],
				summary: {
					total: 1,
					healthy: cliHealth.status === 'healthy' ? 1 : 0,
					warnings: cliHealth.status === 'warning' ? 1 : 0,
					errors: cliHealth.status === 'error' ? 1 : 0,
					unknown: 0
				},
				recommendations: cliHealth.suggestions || []
			};
		} else if (options.network) {
			console.log(chalk.cyan('🔍 Checking network connectivity...'));
			const networkHealth = await healthService.checkNetworkConnectivity(projectConfig);
			healthReport = {
				overall: networkHealth.status,
				timestamp: new Date().toISOString(),
				checks: [networkHealth],
				summary: {
					total: 1,
					healthy: networkHealth.status === 'healthy' ? 1 : 0,
					warnings: networkHealth.status === 'warning' ? 1 : 0,
					errors: networkHealth.status === 'error' ? 1 : 0,
					unknown: 0
				},
				recommendations: networkHealth.suggestions || []
			};
		} else if (options.build) {
			console.log(chalk.cyan('🔍 Checking build system health...'));
			const buildHealth = await healthService.checkBuildSystemHealth(projectConfig);
			healthReport = {
				overall: buildHealth.status,
				timestamp: new Date().toISOString(),
				checks: [buildHealth],
				summary: {
					total: 1,
					healthy: buildHealth.status === 'healthy' ? 1 : 0,
					warnings: buildHealth.status === 'warning' ? 1 : 0,
					errors: buildHealth.status === 'error' ? 1 : 0,
					unknown: 0
				},
				recommendations: buildHealth.suggestions || []
			};
		} else {
			console.log(chalk.cyan('🔍 Running comprehensive health check...'));
			healthReport = await healthService.checkProjectHealth(projectConfig);
		}

		// Display health report
		if (options.json) {
			console.log(JSON.stringify(healthReport, null, 2));
			return;
		}

		// Overall health status
		const statusColor = healthReport.overall === 'healthy' ? chalk.green :
						   healthReport.overall === 'warning' ? chalk.yellow :
						   chalk.red;

		console.log(statusColor(`📊 Overall Health: ${healthReport.overall.toUpperCase()}`));
		console.log(chalk.gray(`🕒 Checked at: ${healthReport.timestamp}`));
		console.log('');

		// Display individual health checks
		healthReport.checks.forEach(check => {
			const checkColor = check.status === 'healthy' ? chalk.green :
							  check.status === 'warning' ? chalk.yellow :
							  check.status === 'error' ? chalk.red :
							  chalk.gray;

			console.log(checkColor(`📋 ${check.category}: ${check.status.toUpperCase()}`));
			console.log(chalk.gray(`   ${check.message}`));

			if (options.detailed && check.details) {
				console.log(chalk.gray('   Details:'));
				Object.entries(check.details).forEach(([key, value]) => {
					if (key !== 'warnings' && key !== 'issues' && key !== 'suggestions') {
						console.log(chalk.gray(`     ${key}: ${JSON.stringify(value)}`));
					}
				});

				if (check.details.warnings && check.details.warnings.length > 0) {
					console.log(chalk.yellow('   Warnings:'));
					check.details.warnings.forEach((warning: string) => {
						console.log(chalk.yellow(`     ⚠️  ${warning}`));
					});
				}

				if (check.details.issues && check.details.issues.length > 0) {
					console.log(chalk.red('   Issues:'));
					check.details.issues.forEach((issue: string) => {
						console.log(chalk.red(`     ❌ ${issue}`));
					});
				}
			}

			if (check.suggestions && check.suggestions.length > 0) {
				console.log(chalk.cyan('   Suggestions:'));
				check.suggestions.forEach(suggestion => {
					console.log(chalk.cyan(`     💡 ${suggestion}`));
				});
			}

			console.log('');
		});

		// Display summary
		const summary = healthReport.summary;
		console.log(chalk.blue('📈 Summary:'));
		console.log(chalk.green(`   ✅ Healthy: ${summary.healthy}`));
		console.log(chalk.yellow(`   ⚠️  Warnings: ${summary.warnings}`));
		console.log(chalk.red(`   ❌ Errors: ${summary.errors}`));
		console.log(chalk.gray(`   ❓ Unknown: ${summary.unknown}`));
		console.log('');

		// Display recommendations
		if (healthReport.recommendations.length > 0) {
			console.log(chalk.blue('🎯 Recommendations:'));
			healthReport.recommendations.forEach(recommendation => {
				console.log(chalk.cyan(`   📝 ${recommendation}`));
			});
			console.log('');
		}

		// Exit with appropriate code
		if (healthReport.overall === 'error') {
			process.exit(1);
		} else if (healthReport.overall === 'warning') {
			process.exit(2);
		} else {
			process.exit(0);
		}

	} catch (error) {
		console.error(chalk.red('❌ Health check failed:'));
		console.error(error instanceof Error ? error.message : 'Unknown error');
		process.exit(1);
	}
}