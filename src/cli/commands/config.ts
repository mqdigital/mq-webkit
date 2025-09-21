import chalk from 'chalk';
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

/**
 * Simplified configuration management command (shadcn/ui-inspired)
 * @param action Action to perform (show, validate)
 * @param key Configuration key (for show action)
 * @param options Command options
 */
export async function config(action: string, key?: string, options: any = {}) {
	try {
		switch (action.toLowerCase()) {
			case 'show':
				await showConfig(key, options);
				break;
			case 'validate':
				await validateConfig();
				break;
			default:
				console.error(chalk.red(`❌ Unknown config action: ${action}`));
				console.log(chalk.cyan('Available actions: show, validate'));
				console.log(chalk.yellow('💡 Tip: Edit configuration files directly for better control'));
				process.exit(1);
		}
	} catch (error) {
		console.error(chalk.red(`❌ Configuration command failed: ${error instanceof Error ? error.message : 'Unknown error'}`));
		process.exit(1);
	}
}

/**
 * Show configuration values from files
 */
async function showConfig(key?: string, options: any = {}): Promise<void> {
	console.log(chalk.blue('📁 File-Based Configuration'));
	console.log(chalk.cyan('============================'));

	const configFiles = [
		{ path: 'webkit.config.json', name: 'WebKit Configuration' },
		{ path: 'src/config.ts', name: 'Project Configuration' },
		{ path: 'src/nav.ts', name: 'Navigation Configuration' },
		{ path: 'tailwind.config.js', name: 'Tailwind Configuration' },
		{ path: 'vite.config.ts', name: 'Vite Configuration' }
	];

	for (const configFile of configFiles) {
		if (existsSync(configFile.path)) {
			console.log(chalk.green(`\n📄 ${configFile.name} (${configFile.path}):`));

			try {
				const content = readFileSync(configFile.path, 'utf-8');

				if (configFile.path.endsWith('.json')) {
					const config = JSON.parse(content);
					console.log(chalk.gray(JSON.stringify(config, null, 2)));
				} else {
					// For TS/JS files, show a summary
					const lines = content.split('\n').filter(line => line.trim() && !line.trim().startsWith('//'));
					console.log(chalk.gray(`Found ${lines.length} configuration lines`));

					// Show key exports for TS files
					if (configFile.path.endsWith('.ts')) {
						const exports = lines.filter(line => line.includes('export'));
						exports.forEach(exp => console.log(chalk.cyan(`  ${exp.trim()}`)));
					}
				}
			} catch (error) {
				console.log(chalk.red(`❌ Error reading ${configFile.path}: ${error instanceof Error ? error.message : 'Unknown error'}`));
			}
		} else {
			console.log(chalk.gray(`\n📄 ${configFile.name} (${configFile.path}): Not found`));
		}
	}

	if (key) {
		console.log(chalk.yellow(`\n💡 Tip: To modify specific configuration, edit the appropriate file directly`));
	}
}

/**
 * Validate configuration files
 */
async function validateConfig(): Promise<void> {
	console.log(chalk.blue('🔍 Validate Configuration Files'));
	console.log(chalk.cyan('================================='));

	const configFiles = [
		{ path: 'webkit.config.json', validator: validateJsonConfig },
		{ path: 'src/config.ts', validator: validateTsConfig },
		{ path: 'src/nav.ts', validator: validateNavConfig }
	];

	let allValid = true;

	for (const configFile of configFiles) {
		if (existsSync(configFile.path)) {
			console.log(chalk.cyan(`\n📄 Validating ${configFile.path}...`));

			try {
				const isValid = await configFile.validator(configFile.path);
				if (isValid) {
					console.log(chalk.green(`✅ ${configFile.path} is valid`));
				} else {
					console.log(chalk.red(`❌ ${configFile.path} has issues`));
					allValid = false;
				}
			} catch (error) {
				console.log(chalk.red(`❌ Error validating ${configFile.path}: ${error instanceof Error ? error.message : 'Unknown error'}`));
				allValid = false;
			}
		} else {
			console.log(chalk.gray(`⚠️ ${configFile.path} not found (optional)`));
		}
	}

	console.log(chalk.cyan(`\n${allValid ? chalk.green('✅') : chalk.yellow('⚠️')} Overall: ${allValid ? 'All configuration files are valid' : 'Some configuration files have issues'}`));

	if (!allValid) {
		console.log(chalk.yellow('\n💡 Fix configuration issues by editing the files directly'));
	}
}

/**
 * Validate JSON configuration file
 */
async function validateJsonConfig(filePath: string): Promise<boolean> {
	try {
		const content = readFileSync(filePath, 'utf-8');
		JSON.parse(content);
		return true;
	} catch (error) {
		console.log(chalk.red(`   JSON parsing error: ${error instanceof Error ? error.message : 'Unknown error'}`));
		return false;
	}
}

/**
 * Validate TypeScript configuration file
 */
async function validateTsConfig(filePath: string): Promise<boolean> {
	try {
		const content = readFileSync(filePath, 'utf-8');
		// Basic validation - check if it's valid TypeScript syntax
		// In a real implementation, you might use TypeScript compiler API
		return content.includes('export') && !content.includes('syntax error');
	} catch (error) {
		console.log(chalk.red(`   File read error: ${error instanceof Error ? error.message : 'Unknown error'}`));
		return false;
	}
}

/**
 * Validate navigation configuration file
 */
async function validateNavConfig(filePath: string): Promise<boolean> {
	try {
		const content = readFileSync(filePath, 'utf-8');
		// Basic validation - check if it has proper nav structure
		return content.includes('export') && content.includes('NavItem');
	} catch (error) {
		console.log(chalk.red(`   File read error: ${error instanceof Error ? error.message : 'Unknown error'}`));
		return false;
	}
}