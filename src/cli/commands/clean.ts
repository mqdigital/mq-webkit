import chalk from 'chalk';
import { existsSync, rmSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { execSync } from 'node:child_process';

/**
 * Clean build artifacts and cache
 * @param options Command options
 */
export async function clean(options: any = {}) {
	try {
		console.log(chalk.blue('🧹 Cleaning project...'));

		const dirsToRemove: string[] = [];

		if (options.all || options.build) {
			dirsToRemove.push('build', 'dist', '.svelte-kit');
		}

		if (options.all || options.cache) {
			dirsToRemove.push('.vercel', '.netlify', '.next', '.cache', 'node_modules/.cache');
		}

		if (options.all) {
			dirsToRemove.push('node_modules');
		}

		// Remove directories
		for (const dir of dirsToRemove) {
			if (existsSync(dir)) {
				console.log(chalk.cyan(`  Removing ${dir}...`));
				rmSync(dir, { recursive: true, force: true });
				console.log(chalk.green(`  ✅ Removed ${dir}`));
			}
		}

		// Clean bun cache if requested
		if (options.all || options.cache) {
			try {
				console.log(chalk.cyan('  Cleaning bun cache...'));
				execSync('bun pm cache rm', { stdio: 'pipe' });
				console.log(chalk.green('  ✅ Cleaned bun cache'));
			} catch (error) {
				console.log(chalk.yellow('  ⚠️  Failed to clean bun cache (this is normal if bun is not installed)'));
			}
		}

		console.log(chalk.green('✅ Cleaning completed!'));

	} catch (error) {
		console.error(chalk.red('❌ Cleaning failed:'));
		console.error(chalk.red(error instanceof Error ? error.message : 'Unknown error'));
		process.exit(1);
	}
}