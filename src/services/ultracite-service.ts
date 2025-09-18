import { randomUUID } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import chalk from 'chalk';
import { execSync } from 'node:child_process';

/**
 * Service for integrating ultracite linting and formatting
 */
export class UltraciteService {
	private readonly projectRoot: string;
	private readonly configPath: string;

	constructor(projectRoot: string = process.cwd()) {
		this.projectRoot = projectRoot;
		this.configPath = join(projectRoot, 'ultracite.config.json');
	}

	/**
	 * Initialize ultracite configuration
	 */
	async initialize(): Promise<void> {
		try {
			console.log(chalk.blue('🔧 Initializing ultracite configuration...'));

			// Check if ultracite is installed
			try {
				execSync('npx ultracite --version', { stdio: 'pipe' });
			} catch {
				console.log(chalk.yellow('⚠️  ultracite not found, installing...'));
				execSync('bun add -D ultracite', { cwd: this.projectRoot, stdio: 'inherit' });
			}

			// Create default configuration
			const config = {
				extends: ['@webkit/ultracite-config'],
				rules: {
					// TypeScript rules
					'@typescript-eslint/no-unused-vars': 'error',
					'@typescript-eslint/no-explicit-any': 'warn',
					'@typescript-eslint/explicit-function-return-type': 'off',
					'@typescript-eslint/explicit-module-boundary-types': 'off',

					// Svelte rules
					'svelte/no-at-html-tags': 'off',
					'svelte/require-store-reactive-accessors': 'error',
					'svelte/valid-compile': 'error',

					// Import rules
					'import/no-unused-modules': 'error',
					'import/order': ['error', {
						'groups': ['builtin', 'external', 'internal', 'parent', 'sibling', 'index'],
						'newlines-between': 'always'
					}],

					// Style rules
					'prettier/prettier': 'error'
				},
				overrides: [
					{
						files: ['*.svelte'],
						rules: {
							'svelte/no-at-html-tags': 'off',
							'svelte/valid-compile': 'error'
						}
					},
					{
						files: ['*.ts'],
						rules: {
							'@typescript-eslint/explicit-function-return-type': 'off'
						}
					}
				]
			};

			writeFileSync(this.configPath, JSON.stringify(config, null, 2));
			console.log(chalk.green('✅ ultracite configuration created'));
		} catch (error) {
			console.error(chalk.red('❌ Failed to initialize ultracite:'), error);
			throw error;
		}
	}

	/**
	 * Run ultracite check
	 */
	async check(): Promise<{ success: boolean; issues: any[] }> {
		try {
			console.log(chalk.blue('🔍 Running ultracite check...'));

			const result = execSync('npx ultracite --check', {
				cwd: this.projectRoot,
				encoding: 'utf8',
				stdio: 'pipe'
			});

			console.log(chalk.green('✅ ultracite check passed'));
			return { success: true, issues: [] };
		} catch (error: any) {
			const issues = this.parseUltraciteOutput(error.stdout || error.message);
			console.log(chalk.red('❌ ultracite check failed'));
			console.log(chalk.yellow(`Found ${issues.length} issues`));
			return { success: false, issues };
		}
	}

	/**
	 * Run ultracite format
	 */
	async format(): Promise<{ success: boolean; files: string[] }> {
		try {
			console.log(chalk.blue('🎨 Running ultracite format...'));

			execSync('npx ultracite --write', {
				cwd: this.projectRoot,
				stdio: 'inherit'
			});

			console.log(chalk.green('✅ Code formatted successfully'));
			return { success: true, files: [] };
		} catch (error: any) {
			console.error(chalk.red('❌ Failed to format code:'), error);
			return { success: false, files: [] };
		}
	}

	/**
	 * Get ultracite configuration
	 */
	getConfig(): any {
		try {
			if (existsSync(this.configPath)) {
				const content = readFileSync(this.configPath, 'utf8');
				return JSON.parse(content);
			}
			return null;
		} catch {
			return null;
		}
	}

	/**
	 * Update ultracite configuration
	 */
	updateConfig(newConfig: any): void {
		try {
			writeFileSync(this.configPath, JSON.stringify(newConfig, null, 2));
			console.log(chalk.green('✅ ultracite configuration updated'));
		} catch (error) {
			console.error(chalk.red('❌ Failed to update ultracite configuration:'), error);
		}
	}

	/**
	 * Parse ultracite output for issues
	 */
	private parseUltraciteOutput(output: string): any[] {
		const issues: any[] = [];
		const lines = output.split('\n');

		for (const line of lines) {
			if (line.includes('error') || line.includes('warning')) {
				// Parse line for file, line, column, message, and rule
				const match = line.match(/^(.+):(\d+):(\d+):\s+(error|warning)\s+(.+)\s+(.+)$/);
				if (match) {
					issues.push({
						file: match[1],
						line: parseInt(match[2]),
						column: parseInt(match[3]),
						severity: match[4],
						message: match[5],
						rule: match[6]
					});
				}
			}
		}

		return issues;
	}

	/**
	 * Add custom rule to configuration
	 */
	addCustomRule(ruleName: string, ruleConfig: any): void {
		const config = this.getConfig() || { rules: {} };
		config.rules = config.rules || {};
		config.rules[ruleName] = ruleConfig;
		this.updateConfig(config);
	}

	/**
	 * Remove custom rule from configuration
	 */
	removeCustomRule(ruleName: string): void {
		const config = this.getConfig();
		if (config && config.rules) {
			delete config.rules[ruleName];
			this.updateConfig(config);
		}
	}

	/**
	 * Get supported file types
	 */
	getSupportedFileTypes(): string[] {
		return ['.ts', '.js', '.svelte', '.json'];
	}

	/**
	 * Check if a file is supported
	 */
	isFileSupported(filePath: string): boolean {
		const ext = filePath.slice(filePath.lastIndexOf('.'));
		return this.getSupportedFileTypes().includes(ext);
	}
}