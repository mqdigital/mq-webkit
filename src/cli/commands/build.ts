import chalk from 'chalk';
import { execSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { join } from 'node:path';

/**
 * Build the application
 * @param options Command options
 */
export async function build(options: any = {}) {
	try {
		const projectRoot = process.cwd();
		const packageJsonPath = join(projectRoot, 'package.json');

		// Check if we're in a WebKit project
		if (!existsSync(packageJsonPath)) {
			console.error(chalk.red('❌ Not a WebKit project (package.json not found)'));
			process.exit(1);
		}

		// Check if it's a SvelteKit project
		const packageJson = JSON.parse(require('fs').readFileSync(packageJsonPath, 'utf8'));
		const hasSvelteKit = packageJson.dependencies?.['@sveltejs/kit'] ||
		                   packageJson.devDependencies?.['@sveltejs/kit'];

		if (!hasSvelteKit) {
			console.error(chalk.red('❌ Not a SvelteKit project'));
			process.exit(1);
		}

		console.log(chalk.blue('🏗️  Building WebKit application...'));

		// Clean previous build
		const buildDir = join(projectRoot, 'build');
		if (existsSync(buildDir)) {
			console.log(chalk.gray('🧹 Cleaning previous build...'));
			execSync(`rm -rf ${buildDir}`, { stdio: 'ignore' });
		}

		// Run type checking if TypeScript is enabled
		if (existsSync(join(projectRoot, 'tsconfig.json'))) {
			console.log(chalk.blue('🔍 Running type checking...'));
			try {
				execSync('npm run typecheck', { stdio: 'inherit', cwd: projectRoot });
			} catch (error) {
				if (!options.force) {
					console.error(chalk.red('❌ Type checking failed'));
					console.log(chalk.yellow('Use --force to build anyway'));
					process.exit(1);
				}
				console.log(chalk.yellow('⚠️  Type checking failed, continuing with --force'));
			}
		}

		// Run linting if available
		if (packageJson.scripts?.lint) {
			console.log(chalk.blue('🔍 Running linting...'));
			try {
				execSync('npm run lint', { stdio: 'inherit', cwd: projectRoot });
			} catch (error) {
				if (!options.force) {
					console.error(chalk.red('❌ Linting failed'));
					console.log(chalk.yellow('Use --force to build anyway'));
					process.exit(1);
				}
				console.log(chalk.yellow('⚠️  Linting failed, continuing with --force'));
			}
		}

		// Run the actual build
		console.log(chalk.blue('🔨 Building application...'));
		execSync('npm run build', { stdio: 'inherit', cwd: projectRoot });

		// Check if build succeeded
		if (existsSync(join(projectRoot, '.svelte-kit', 'build')) ||
		    existsSync(join(projectRoot, 'build'))) {
			console.log(chalk.green('✅ Build completed successfully!'));

			// Show build output location
			const outputDir = existsSync(join(projectRoot, '.svelte-kit', 'build'))
				? '.svelte-kit/build'
				: 'build';
			console.log(chalk.cyan(`📦 Output: ${outputDir}`));

			// Show build size if optimization was requested
			if (options.optimize || options.analyze) {
				try {
					const stats = require('fs').statSync(join(projectRoot, outputDir));
					console.log(chalk.blue(`📊 Build size: ${(stats.size / 1024 / 1024).toFixed(2)} MB`));
				} catch (error) {
					// Ignore stats errors
				}
			}
		} else {
			console.error(chalk.red('❌ Build failed - no output directory found'));
			process.exit(1);
		}

	} catch (error) {
		console.error(chalk.red('❌ Build failed:'));
		if (error instanceof Error) {
			console.error(chalk.red(error.message));
		}
		process.exit(1);
	}
}