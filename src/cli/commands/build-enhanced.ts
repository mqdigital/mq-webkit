import { execSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { BaseCommand, CommandOptions } from '../base-command.js';

export interface BuildOptions extends CommandOptions {
	force?: boolean;
	optimize?: boolean;
	analyze?: boolean;
	mode?: 'development' | 'production';
	environment?: string;
	clean?: boolean;
	watch?: boolean;
}

export class BuildCommand extends BaseCommand {
	async execute(options: BuildOptions): Promise<void> {
		this.validateProject();
		this.isWebKitProject();

		const startTime = Date.now();
		const projectRoot = this.context.projectRoot;
		const packageJsonPath = join(projectRoot, 'package.json');

		this.info('🏗️ Building WebKit application...');

		// Load package.json to understand project structure
		const packageJson = this.loadPackageJson(packageJsonPath);

		// Clean previous build if requested
		if (options.clean) {
			await this.cleanBuild(projectRoot);
		}

		// Run pre-build checks
		await this.runPreBuildChecks(packageJson, options);

		// Build the application
		await this.buildApplication(projectRoot, packageJson, options);

		// Run post-build steps
		await this.runPostBuildSteps(projectRoot, options);

		const duration = Date.now() - startTime;
		this.success(`✅ Build completed successfully in ${duration}ms!`);

		// Show build results
		await this.showBuildResults(projectRoot, options);
	}

	private loadPackageJson(packageJsonPath: string): any {
		try {
			const content = readFileSync(packageJsonPath, 'utf8');
			return JSON.parse(content);
		} catch (error) {
			throw new Error(`Failed to read package.json: ${error}`);
		}
	}

	private async cleanBuild(projectRoot: string): Promise<void> {
		this.step(1, 5, 'Cleaning previous build...');

		const buildDirs = [
			join(projectRoot, 'build'),
			join(projectRoot, '.svelte-kit'),
			join(projectRoot, 'dist'),
			join(projectRoot, '.output')
		];

		for (const dir of buildDirs) {
			if (existsSync(dir)) {
				execSync(`rm -rf ${dir}`, { stdio: 'ignore', cwd: projectRoot });
			}
		}
	}

	private async runPreBuildChecks(packageJson: any, options: BuildOptions): Promise<void> {
		const projectRoot = this.context.projectRoot;

		// Check TypeScript if available
		if (existsSync(join(projectRoot, 'tsconfig.json'))) {
			this.step(2, 5, 'Running type checking...');
			try {
				execSync('npm run typecheck || npx tsc --noEmit', {
					stdio: 'inherit',
					cwd: projectRoot
				});
			} catch (error) {
				if (!options.force) {
					throw new Error('Type checking failed. Use --force to build anyway');
				}
				this.warn('Type checking failed, continuing with --force');
			}
		}

		// Run linting if available
		if (packageJson.scripts?.lint) {
			this.step(3, 5, 'Running linting...');
			try {
				execSync('npm run lint', { stdio: 'inherit', cwd: projectRoot });
			} catch (error) {
				if (!options.force) {
					throw new Error('Linting failed. Use --force to build anyway');
				}
				this.warn('Linting failed, continuing with --force');
			}
		}

		// Check for required dependencies
		this.step(4, 5, 'Validating dependencies...');
		await this.validateDependencies(packageJson);
	}

	private async validateDependencies(packageJson: any): Promise<void> {
		const requiredDeps = ['@sveltejs/kit', 'svelte'];
		const allDeps = { ...packageJson.dependencies, ...packageJson.devDependencies };

		for (const dep of requiredDeps) {
			if (!allDeps[dep]) {
				throw new Error(`Missing required dependency: ${dep}`);
			}
		}
	}

	private async buildApplication(projectRoot: string, packageJson: any, options: BuildOptions): Promise<void> {
		this.step(5, 5, 'Building application...');

		// Set environment variables
		const env = {
			...process.env,
			NODE_ENV: options.mode || 'production',
			BUILD_MODE: options.mode || 'production'
		};

		if (options.environment) {
			env.ENVIRONMENT = options.environment;
		}

		// Determine build command
		let buildCommand = 'npm run build';

		// Check for specific build scripts
		if (packageJson.scripts?.['build:prod']) {
			buildCommand = options.mode === 'development' ? 'npm run build:dev' : 'npm run build:prod';
		} else if (packageJson.scripts?.['build:production']) {
			buildCommand = options.mode === 'development' ? 'npm run build:development' : 'npm run build:production';
		}

		// Execute build
		try {
			execSync(buildCommand, {
				stdio: 'inherit',
				cwd: projectRoot,
				env
			});
		} catch (error) {
			throw new Error(`Build command failed: ${error}`);
		}
	}

	private async runPostBuildSteps(projectRoot: string, options: BuildOptions): Promise<void> {
		// Run optimization if requested
		if (options.optimize) {
			this.info('🔧 Running build optimization...');
			try {
				// Run post-build optimization scripts if available
				if (existsSync(join(projectRoot, 'post-build.js'))) {
					execSync('node post-build.js', { stdio: 'inherit', cwd: projectRoot });
				}
			} catch (error) {
				this.warn('Build optimization failed, continuing anyway');
			}
		}

		// Run build analysis if requested
		if (options.analyze) {
			this.info('📊 Analyzing build...');
			try {
				// Run build analysis if available
				if (existsSync(join(projectRoot, 'analyze-build.js'))) {
					execSync('node analyze-build.js', { stdio: 'inherit', cwd: projectRoot });
				}
			} catch (error) {
				this.warn('Build analysis failed, continuing anyway');
			}
		}
	}

	private async showBuildResults(projectRoot: string, options: BuildOptions): Promise<void> {
		// Find build output directory
		const outputDirs = [
			join(projectRoot, '.svelte-kit', 'build'),
			join(projectRoot, 'build'),
			join(projectRoot, 'dist'),
			join(projectRoot, '.output')
		];

		let outputDir = null;
		for (const dir of outputDirs) {
			if (existsSync(dir)) {
				outputDir = dir;
				break;
			}
		}

		if (!outputDir) {
			throw new Error('Build failed - no output directory found');
		}

		const relativeOutputDir = outputDir.replace(projectRoot + '/', '');
		this.info(`📦 Output: ${relativeOutputDir}`);

		// Show build size
		if (options.optimize || options.analyze) {
			try {
				const { getDirectorySize } = await import('../../utils/filesystem.js');
				const size = getDirectorySize(outputDir);
				this.info(`📊 Build size: ${(size / 1024 / 1024).toFixed(2)} MB`);
			} catch (error) {
				// Ignore size calculation errors
			}
		}

		// Show deployment info
		this.info('\n🚀 Deployment ready!');
		this.info('  • Static files are built and ready for deployment');
		this.info('  • You can deploy to any static hosting service');
		this.info('  • Use "webkit deploy" to deploy to configured platforms');

		// Show next steps
		if (options.mode === 'development') {
			this.info('\n📋 Development build:');
			this.info('  • Use "webkit dev" to start development server');
			this.info('  • Use "webkit build --mode=production" for production build');
		} else {
			this.info('\n📋 Production build:');
			this.info('  • Use "webkit preview" to preview the build locally');
			this.info('  • Use "webkit deploy" to deploy to production');
		}
	}

	async executeWatch(options: BuildOptions): Promise<void> {
		this.validateProject();
		this.isWebKitProject();

		this.info('👁️ Starting watch build mode...');

		const projectRoot = this.context.projectRoot;
		const packageJson = this.loadPackageJson(join(projectRoot, 'package.json'));

		// Determine watch command
		let watchCommand = 'npm run dev';
		if (packageJson.scripts?.['build:watch']) {
			watchCommand = 'npm run build:watch';
		} else if (packageJson.scripts?.['watch']) {
			watchCommand = 'npm run watch';
		}

		try {
			execSync(watchCommand, {
				stdio: 'inherit',
				cwd: projectRoot
			});
		} catch (error) {
			throw new Error(`Watch build failed: ${error}`);
		}
	}
}

/**
 * Legacy function for backward compatibility
 */
export async function build(options: BuildOptions = {}): Promise<void> {
	const command = new BuildCommand();

	if (options.watch) {
		await command.executeWatch(options);
	} else {
		await command.run(options);
	}
}