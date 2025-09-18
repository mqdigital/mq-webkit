import { randomUUID } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import chalk from 'chalk';
import { execSync } from 'node:child_process';

/**
 * Service for bun package manager integration
 */
export class BunService {
	private readonly projectRoot: string;
	private readonly packageJsonPath: string;
	private readonly lockfilePath: string;

	constructor(projectRoot: string = process.cwd()) {
		this.projectRoot = projectRoot;
		this.packageJsonPath = join(projectRoot, 'package.json');
		this.lockfilePath = join(projectRoot, 'bun.lockb');
	}

	/**
	 * Get bun version
	 */
	getVersion(): string {
		try {
			return execSync('bun --version', { encoding: 'utf8' }).trim();
		} catch {
			return 'unknown';
		}
	}

	/**
	 * Check if bun is available
	 */
	isAvailable(): boolean {
		try {
			execSync('bun --version', { stdio: 'pipe' });
			return true;
		} catch {
			return false;
		}
	}

	/**
	 * Install dependencies
	 */
	async install(options: { production?: boolean; development?: boolean; exact?: boolean } = {}): Promise<void> {
		try {
			console.log(chalk.blue('📦 Installing dependencies with bun...'));

			const args: string[] = ['install'];

			if (options.production) {
				args.push('--production');
			}

			if (options.development) {
				args.push('--development');
			}

			if (options.exact) {
				args.push('--exact');
			}

			execSync(`bun ${args.join(' ')}`, {
				cwd: this.projectRoot,
				stdio: 'inherit'
			});

			console.log(chalk.green('✅ Dependencies installed successfully'));
		} catch (error) {
			console.error(chalk.red('❌ Failed to install dependencies:'), error);
			throw error;
		}
	}

	/**
	 * Add a dependency
	 */
	async addDependency(
		packages: string | string[],
		options: {
			dev?: boolean;
			exact?: boolean;
			optional?: boolean;
			peer?: boolean;
		} = {}
	): Promise<void> {
		try {
			const packageList = Array.isArray(packages) ? packages : [packages];
			console.log(chalk.blue(`➕ Adding ${packageList.join(', ')}...`));

			const args: string[] = ['add'];

			if (options.dev) {
				args.push('--development');
			}

			if (options.exact) {
				args.push('--exact');
			}

			if (options.optional) {
				args.push('--optional');
			}

			if (options.peer) {
				args.push('--peer');
			}

			args.push(...packageList);

			execSync(`bun ${args.join(' ')}`, {
				cwd: this.projectRoot,
				stdio: 'inherit'
			});

			console.log(chalk.green(`✅ Added ${packageList.join(', ')} successfully`));
		} catch (error) {
			console.error(chalk.red('❌ Failed to add dependency:'), error);
			throw error;
		}
	}

	/**
	 * Remove a dependency
	 */
	async removeDependency(packages: string | string[]): Promise<void> {
		try {
			const packageList = Array.isArray(packages) ? packages : [packages];
			console.log(chalk.blue(`🗑️  Removing ${packageList.join(', ')}...`));

			execSync(`bun remove ${packageList.join(' ')}`, {
				cwd: this.projectRoot,
				stdio: 'inherit'
			});

			console.log(chalk.green(`✅ Removed ${packageList.join(', ')} successfully`));
		} catch (error) {
			console.error(chalk.red('❌ Failed to remove dependency:'), error);
			throw error;
		}
	}

	/**
	 * Update dependencies
	 */
	async updateDependencies(
		packages?: string | string[],
		options: { latest?: boolean; exact?: boolean } = {}
	): Promise<void> {
		try {
			const packageList = packages ? (Array.isArray(packages) ? packages : [packages]) : [];

			if (packageList.length > 0) {
				console.log(chalk.blue(`🔄 Updating ${packageList.join(', ')}...`));
			} else {
				console.log(chalk.blue('🔄 Updating all dependencies...'));
			}

			const args: string[] = ['update'];

			if (options.latest) {
				args.push('--latest');
			}

			if (options.exact) {
				args.push('--exact');
			}

			if (packageList.length > 0) {
				args.push(...packageList);
			}

			execSync(`bun ${args.join(' ')}`, {
				cwd: this.projectRoot,
				stdio: 'inherit'
			});

			console.log(chalk.green('✅ Dependencies updated successfully'));
		} catch (error) {
			console.error(chalk.red('❌ Failed to update dependencies:'), error);
			throw error;
		}
	}

	/**
	 * Run scripts
	 */
	async runScript(scriptName: string, args: string[] = []): Promise<string> {
		try {
			console.log(chalk.blue(`🚀 Running script: ${scriptName}`));

			const result = execSync(`bun run ${scriptName} ${args.join(' ')}`, {
				cwd: this.projectRoot,
				encoding: 'utf8',
				stdio: 'pipe'
			});

			return result;
		} catch (error: any) {
			console.error(chalk.red(`❌ Failed to run script ${scriptName}:`), error);
			throw error;
		}
	}

	/**
	 * Get package information
	 */
	getPackageInfo(packageName: string): any {
		try {
			const result = execSync(`bun pm info ${packageName} --json`, {
				cwd: this.projectRoot,
				encoding: 'utf8',
				stdio: 'pipe'
			});

			return JSON.parse(result);
		} catch {
			return null;
		}
	}

	/**
	 * Check for outdated packages
	 */
	async getOutdatedPackages(): Promise<any[]> {
		try {
			const result = execSync('bun outdated', {
				cwd: this.projectRoot,
				encoding: 'utf8',
				stdio: 'pipe'
			});

			return this.parseOutdatedOutput(result);
		} catch {
			return [];
		}
	}

	/**
	 * Prune unused dependencies
	 */
	async prune(): Promise<void> {
		try {
			console.log(chalk.blue('🧹 Pruning unused dependencies...'));

			execSync('bun prune', {
				cwd: this.projectRoot,
				stdio: 'inherit'
			});

			console.log(chalk.green('✅ Unused dependencies pruned'));
		} catch (error) {
			console.error(chalk.red('❌ Failed to prune dependencies:'), error);
			throw error;
		}
	}

	/**
	 * Clean cache
	 */
	async cleanCache(): Promise<void> {
		try {
			console.log(chalk.blue('🧹 Cleaning bun cache...'));

			execSync('bun pm cache rm', {
				cwd: this.projectRoot,
				stdio: 'inherit'
			});

			console.log(chalk.green('✅ Cache cleaned'));
		} catch (error) {
			console.error(chalk.red('❌ Failed to clean cache:'), error);
			throw error;
		}
	}

	/**
	 * Check if lockfile exists
	 */
	hasLockfile(): boolean {
		return existsSync(this.lockfilePath);
	}

	/**
	 * Parse outdated packages output
	 */
	private parseOutdatedOutput(output: string): any[] {
		const lines = output.split('\n');
		const packages: any[] = [];

		for (const line of lines) {
			if (line.includes('->')) {
				const parts = line.split(/\s+/);
				if (parts.length >= 4) {
					packages.push({
						name: parts[0],
						current: parts[1],
						latest: parts[3],
						wanted: parts[5] || parts[3]
					});
				}
			}
		}

		return packages;
	}

	/**
	 * Get package.json content
	 */
	getPackageJson(): any {
		try {
			const content = readFileSync(this.packageJsonPath, 'utf8');
			return JSON.parse(content);
		} catch {
			return null;
		}
	}

	/**
	 * Update package.json
	 */
	updatePackageJson(updates: any): void {
		try {
			const packageJson = this.getPackageJson() || {};
			const updated = { ...packageJson, ...updates };
			writeFileSync(this.packageJsonPath, JSON.stringify(updated, null, 2));
		} catch (error) {
			console.error(chalk.red('❌ Failed to update package.json:'), error);
		}
	}
}