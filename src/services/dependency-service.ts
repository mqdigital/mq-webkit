import { randomUUID } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { z } from 'zod';
import chalk from 'chalk';
import { execSync } from 'node:child_process';
import { ProjectDependency, DependencyType, DependencyScope, SecurityVulnerability } from '../models/project-dependency.js';
import { DependencyUpdate } from '../models/dependency-update.js';
import { PackageManagerConfig, PackageManagerType } from '../models/package-manager-config.js';

/**
 * Service for managing project dependencies using bun as the exclusive package manager
 */
export class DependencyService {
	private readonly projectRoot: string;
	private readonly configPath: string;
	private readonly lockfilePath: string;
	private readonly bunConfig: PackageManagerConfig;

	constructor(projectRoot: string = process.cwd()) {
		this.projectRoot = projectRoot;
		this.configPath = join(projectRoot, 'webkit.config.json');
		this.lockfilePath = join(projectRoot, 'bun.lockb');

		this.bunConfig = {
			id: randomUUID(),
			type: PackageManagerType.BUN,
			name: 'bun',
			version: this.getBunVersion(),
			configPath: join(projectRoot, 'bun.lockb'),
			enabled: true,
			options: {
				production: false,
				devDependencies: true,
				exact: false,
				global: false,
				force: false,
				noSave: false,
				noOptional: false,
				peer: false,
				legacyPeerDeps: false
			},
			scripts: {},
			registry: 'https://registry.npmjs.org/',
			supportsLockfile: true,
			supportsCache: true,
			cacheLocation: join(process.env.HOME || '', '.bun', 'cache')
		};
	}

	/**
	 * Add a dependency to the project
	 */
	async addDependency(
		name: string,
		options: {
			type?: DependencyType;
			scope?: DependencyScope;
			version?: string;
			dev?: boolean;
			exact?: boolean;
			force?: boolean;
		} = {}
	): Promise<ProjectDependency> {
		const startTime = Date.now();

		try {
			const dependencyType = options.type || DependencyType.PRODUCTION;
			const dependencyScope = options.scope || DependencyScope.DIRECT;

			// Build bun command
			const args: string[] = ['add'];

			if (options.dev) {
				args.push('--development');
			}

			if (options.exact) {
				args.push('--exact');
			}

			if (options.force) {
				args.push('--force');
			}

			const packageSpec = options.version ? `${name}@${options.version}` : name;
			args.push(packageSpec);

			// Execute bun command
			console.log(chalk.blue(`➕ Adding ${name}...`));
			execSync(`bun ${args.join(' ')}`, {
				cwd: this.projectRoot,
				stdio: 'inherit'
			});

			// Create dependency object
			const dependency = new ProjectDependency({
				id: randomUUID(),
				name,
				version: options.version || 'latest',
				type: dependencyType,
				scope: dependencyScope,
				isDev: options.dev || false,
				createdAt: new Date().toISOString(),
				updatedAt: new Date().toISOString(),
				packageJson: this.getPackageJson(),
				resolutions: {}
			});

			console.log(chalk.green(`✅ Added ${name} successfully`));
			return dependency;

		} catch (error) {
			console.error(chalk.red(`❌ Failed to add ${name}: ${error instanceof Error ? error.message : 'Unknown error'}`));
			throw error;
		}
	}

	/**
	 * Update one or more dependencies
	 */
	async updateDependencies(
		dependencies?: string[],
		options: {
			latest?: boolean;
			scope?: 'production' | 'development';
			force?: boolean;
			dryRun?: boolean;
		} = {}
	): Promise<DependencyUpdate> {
		const startTime = Date.now();

		try {
			const update = new DependencyUpdate({
				id: randomUUID(),
				type: 'scheduled',
				status: 'running',
				scheduledAt: new Date().toISOString(),
				startedAt: new Date().toISOString(),
				dependencies: [],
				options: {
					production: options.scope === 'production',
					development: options.scope === 'development',
					force: options.force,
					dryRun: options.dryRun
				}
			});

			// Build bun command
			const args: string[] = ['update'];

			if (options.latest) {
				args.push('--latest');
			}

			if (options.force) {
				args.push('--force');
			}

			if (options.dryRun) {
				args.push('--dry-run');
			}

			if (options.scope) {
				if (options.scope === 'production') {
					args.push('--production');
				} else {
					args.push('--development');
				}
			}

			if (dependencies && dependencies.length > 0) {
				args.push(...dependencies);
			}

			// Execute bun command
			console.log(chalk.blue('🔄 Updating dependencies...'));
			execSync(`bun ${args.join(' ')}`, {
				cwd: this.projectRoot,
				stdio: 'inherit'
			});

			// Update status
			update.status = 'completed';
			update.completedAt = new Date().toISOString();
			update.duration = Date.now() - startTime;

			console.log(chalk.green('✅ Dependencies updated successfully'));
			return update;

		} catch (error) {
			console.error(chalk.red(`❌ Failed to update dependencies: ${error instanceof Error ? error.message : 'Unknown error'}`));
			throw error;
		}
	}

	/**
	 * Remove a dependency from the project
	 */
	async removeDependency(name: string, options: { dev?: boolean; global?: boolean } = {}): Promise<boolean> {
		try {
			const args: string[] = ['remove'];

			if (options.dev) {
				args.push('--development');
			}

			if (options.global) {
				args.push('--global');
			}

			args.push(name);

			// Execute bun command
			console.log(chalk.blue(`🗑️  Removing ${name}...`));
			execSync(`bun ${args.join(' ')}`, {
				cwd: this.projectRoot,
				stdio: 'inherit'
			});

			console.log(chalk.green(`✅ Removed ${name} successfully`));
			return true;

		} catch (error) {
			console.error(chalk.red(`❌ Failed to remove ${name}: ${error instanceof Error ? error.message : 'Unknown error'}`));
			throw error;
		}
	}

	/**
	 * Check for security vulnerabilities in dependencies
	 */
	async checkSecurity(options: { audit?: boolean; fix?: boolean } = {}): Promise<SecurityVulnerability[]> {
		try {
			const vulnerabilities: SecurityVulnerability[] = [];

			// Run bun audit
			console.log(chalk.blue('🔍 Checking for security vulnerabilities...'));

			const auditResult = execSync('bun audit', {
				cwd: this.projectRoot,
				encoding: 'utf8'
			});

			// Parse audit results (simplified parsing)
			const lines = auditResult.split('\n');
			for (const line of lines) {
				if (line.includes('vulnerability') || line.includes('vulnerable')) {
					const match = line.match(/(\d+) vulnerabilities?/);
					if (match) {
						const count = parseInt(match[1]);
						for (let i = 0; i < count; i++) {
							vulnerabilities.push(new SecurityVulnerability({
								id: randomUUID(),
								packageName: 'unknown',
								vulnerableVersions: '*',
								patchedVersions: 'N/A',
								severity: 'moderate',
								title: 'Security vulnerability found',
								url: 'https://npmjs.com/advisories',
								createdAt: new Date().toISOString()
							}));
						}
					}
				}
			}

			if (vulnerabilities.length > 0) {
				console.log(chalk.yellow(`⚠️  Found ${vulnerabilities.length} security vulnerabilities`));

				if (options.fix) {
					console.log(chalk.blue('🔧 Attempting to fix vulnerabilities...'));
					execSync('bun audit fix', {
						cwd: this.projectRoot,
						stdio: 'inherit'
					});
					console.log(chalk.green('✅ Applied security fixes'));
				}
			} else {
				console.log(chalk.green('✅ No security vulnerabilities found'));
			}

			return vulnerabilities;

		} catch (error) {
			console.error(chalk.red(`❌ Failed to check security: ${error instanceof Error ? error.message : 'Unknown error'}`));
			throw error;
		}
	}

	/**
	 * Get current project dependencies
	 */
	getDependencies(): { production: Array<{name: string, version: string}>; development: Array<{name: string, version: string}> } {
		try {
			const packageJson = this.getPackageJson();
			const production = Object.entries(packageJson.dependencies || {}).map(([name, version]) => ({ name, version }));
			const development = Object.entries(packageJson.devDependencies || {}).map(([name, version]) => ({ name, version }));

			return { production, development };
		} catch (error) {
			console.error(chalk.red('❌ Failed to get dependencies'));
			throw error;
		}
	}

	/**
	 * Check if a dependency is installed
	 */
	isDependencyInstalled(name: string): boolean {
		try {
			const { production, development } = this.getDependencies();
			return production.some(dep => dep.name === name) || development.some(dep => dep.name === name);
		} catch {
			return false;
		}
	}

	/**
	 * Get bun version
	 */
	private getBunVersion(): string {
		try {
			return execSync('bun --version', { encoding: 'utf8' }).trim();
		} catch {
			return 'unknown';
		}
	}

	/**
	 * Get package.json content
	 */
	private getPackageJson(): any {
		const packageJsonPath = join(this.projectRoot, 'package.json');

		if (!existsSync(packageJsonPath)) {
			throw new Error('package.json not found');
		}

		const content = readFileSync(packageJsonPath, 'utf8');
		return JSON.parse(content);
	}

	/**
	 * Install all dependencies from package.json
	 */
	async install(): Promise<void> {
		try {
			console.log(chalk.blue('📦 Installing dependencies...'));
			execSync('bun install', {
				cwd: this.projectRoot,
				stdio: 'inherit'
			});
			console.log(chalk.green('✅ Dependencies installed successfully'));
		} catch (error) {
			console.error(chalk.red(`❌ Failed to install dependencies: ${error instanceof Error ? error.message : 'Unknown error'}`));
			throw error;
		}
	}

	/**
	 * Clean the bun cache
	 */
	async cleanCache(): Promise<void> {
		try {
			console.log(chalk.blue('🧹 Cleaning bun cache...'));
			execSync('bun pm cache rm', {
				stdio: 'inherit'
			});
			console.log(chalk.green('✅ Cache cleaned successfully'));
		} catch (error) {
			console.error(chalk.red(`❌ Failed to clean cache: ${error instanceof Error ? error.message : 'Unknown error'}`));
			throw error;
		}
	}
}