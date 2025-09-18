import chalk from 'chalk';
import { execSync } from 'node:child_process';

/**
 * Install project dependencies
 * @param options Command options
 */
export async function install(options: any = {}) {
	try {
		console.log(chalk.blue('📦 Installing dependencies...'));

		const args = ['bun', 'install'];

		if (options.frozenLockfile) {
			args.push('--frozen-lockfile');
		}

		if (options.pureLockfile) {
			args.push('--pure-lockfile');
		}

		if (options.noSave) {
			args.push('--no-save');
		}

		execSync(args.join(' '), {
			cwd: process.cwd(),
			stdio: 'inherit'
		});

		console.log(chalk.green('✅ Dependencies installed successfully!'));

	} catch (error) {
		console.error(chalk.red('❌ Installation failed:'));
		console.error(chalk.red(error instanceof Error ? error.message : 'Unknown error'));
		process.exit(1);
	}
}